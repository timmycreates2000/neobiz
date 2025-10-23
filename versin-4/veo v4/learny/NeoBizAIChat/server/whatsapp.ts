import makeWASocket, { 
  DisconnectReason, 
  useMultiFileAuthState,
  WASocket,
  makeCacheableSignalKeyStore
} from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import QRCode from "qrcode";
import { storage } from "./storage";
import { handleIncomingMessage } from "./gemini-assistant";
import pino from 'pino';
import { rm } from 'fs/promises';
import { existsSync } from 'fs';

const logger = pino({ level: 'info' });

let whatsappClient: WASocket | null = null;
let isInitializing = false;
let isManualDisconnect = false;

export async function initializeWhatsApp(): Promise<void> {
  if (whatsappClient || isInitializing) {
    return;
  }

  // Reset manual disconnect flag when initializing
  isManualDisconnect = false;
  isInitializing = true;

  try {
    const { state, saveCreds } = await useMultiFileAuthState('.wwebjs_auth/baileys_auth');

    whatsappClient = makeWASocket({
      auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, logger),
      },
      logger,
      printQRInTerminal: false,
      browser: ['NeoBiz AI Chat', 'Chrome', '1.0.0'],
    });

    whatsappClient.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        console.log('QR Code received');
        try {
          const qrDataUrl = await QRCode.toDataURL(qr);
          await storage.updateWhatsappSession({
            status: "qr_ready",
            qrCode: qrDataUrl,
          });
        } catch (error) {
          console.error("Error generating QR code:", error);
        }
      }

      if (connection === 'close') {
        const wasLoggedOut = (lastDisconnect?.error as Boom)?.output?.statusCode === DisconnectReason.loggedOut;
        const shouldReconnect = !wasLoggedOut && !isManualDisconnect;
        console.log('Connection closed:', lastDisconnect?.error, 'Manual disconnect:', isManualDisconnect, 'Reconnecting:', shouldReconnect);
        
        await storage.updateWhatsappSession({
          status: "disconnected",
          qrCode: null,
        });

        whatsappClient = null;
        isInitializing = false;

        // Only reconnect if not manually disconnected and not logged out
        if (shouldReconnect) {
          setTimeout(() => initializeWhatsApp(), 3000);
        }
      } else if (connection === 'open') {
        console.log('WhatsApp connection opened!');
        await storage.updateWhatsappSession({
          status: "connected",
          qrCode: null,
          lastConnected: new Date(),
        });
      } else if (connection === 'connecting') {
        console.log('WhatsApp connecting...');
        await storage.updateWhatsappSession({
          status: "connecting",
        });
      }
    });

    whatsappClient.ev.on('creds.update', saveCreds);

    whatsappClient.ev.on('messages.upsert', async (m) => {
      try {
        const config = await storage.getBusinessConfig();
        if (!config?.aiEnabled) {
          return;
        }

        for (const message of m.messages) {
          if (message.key.fromMe || !message.message) continue;

          const messageText = message.message.conversation 
            || message.message.extendedTextMessage?.text 
            || '';

          if (!messageText) continue;

          const customerPhone = message.key.remoteJid?.replace('@s.whatsapp.net', '') || '';
          const customerName = message.pushName || customerPhone;

          const response = await handleIncomingMessage(
            messageText,
            customerPhone,
            customerName
          );

          if (response && whatsappClient) {
            await whatsappClient.sendMessage(message.key.remoteJid!, {
              text: response
            });
          }
        }
      } catch (error) {
        console.error("Error handling message:", error);
      }
    });

    await storage.saveWhatsappSession({
      sessionId: "neobiz-session-" + Date.now(),
      status: "connecting",
      qrCode: null,
    });

    isInitializing = false;
  } catch (error) {
    console.error("Error initializing WhatsApp:", error);
    isInitializing = false;
    whatsappClient = null;
    await storage.updateWhatsappSession({
      status: "disconnected",
    });
  }
}

export async function disconnectWhatsApp(): Promise<void> {
  try {
    // Set flag to prevent auto-reconnect
    isManualDisconnect = true;
    
    if (whatsappClient) {
      await whatsappClient.logout();
      whatsappClient = null;
    }
    
    // Remove auth files to allow QR code to show again
    const authPath = '.wwebjs_auth';
    if (existsSync(authPath)) {
      await rm(authPath, { recursive: true, force: true });
      console.log('WhatsApp auth files removed successfully');
    }
    
    await storage.updateWhatsappSession({
      status: "disconnected",
      qrCode: null,
    });
    
    console.log('WhatsApp disconnected successfully. Auto-reconnect disabled.');
  } catch (error) {
    console.error('Error during disconnect:', error);
    // Still try to update status even if logout fails
    await storage.updateWhatsappSession({
      status: "disconnected",
      qrCode: null,
    });
    throw error;
  }
}

export function getWhatsAppClient(): WASocket | null {
  return whatsappClient;
}
