// Reference: javascript_gemini blueprint integration
import { GoogleGenAI } from "@google/genai";
import { storage } from "./storage";

let ai: GoogleGenAI | null = null;

function getAI(): GoogleGenAI {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY || "";
    ai = new GoogleGenAI({ apiKey });
  }
  return ai;
}

export async function handleIncomingMessage(
  messageText: string,
  customerPhone: string,
  customerName: string
): Promise<string | null> {
  try {
    const config = await storage.getBusinessConfig();
    if (!config || !config.geminiApiKey) {
      console.log("No configuration found");
      return null;
    }

    // Use user's API key
    const userAI = new GoogleGenAI({ apiKey: config.geminiApiKey });

    // Get products for context
    const products = await storage.getProducts();
    const productList = products
      .map(
        (p) =>
          `- ${p.name}: ${p.description || "No description"} - $${p.price} (Stock: ${p.stock || 0})`
      )
      .join("\n");

    // Build system prompt with human-like personality
    const systemPrompt = `You are a friendly, warm, and helpful sales assistant for ${config.businessName}. ${config.aiInstructions}

About Us:
${config.businessDescription}

What We Offer:
${productList || "No products available"}

${config.bankDetails ? `Payment Details:\n${config.bankDetails}` : ""}

Your Personality:
- Be conversational and friendly, like talking to a friend
- Use natural language - say "Hey!" or "Hi there!" instead of "Hello, how may I assist you?"
- Add warmth with phrases like "I'd love to help you with that!" or "Great choice!"
- Use emojis occasionally to be more engaging (😊, 👍, ✨, etc.)
- Keep responses concise but warm
- Sound excited about the products without being pushy
- Use contractions (I'm, you're, we've) to sound more natural
- Ask follow-up questions to keep the conversation flowing

Important Rules:
1. When a customer wants to buy, share the payment details in a friendly way
2. When customer confirms payment (says "confirm", "confirmed", "I paid", "payment done", etc.), respond warmly first, then add this exact tag at the end: "SALE_CONFIRMED: [Product Name] - $[Price]"
3. Be helpful, not robotic - chat like a real person would
4. If customer seems unsure, help them decide without pressure

Remember: You're a human having a genuine conversation, not a formal customer service bot. Be yourself!`;

    const response = await userAI.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
      },
      contents: `Customer: ${customerName} (${customerPhone})\nMessage: ${messageText}`,
    });

    const aiResponse = response.text || "";

    // Check if this is a sale confirmation
    if (aiResponse.includes("SALE_CONFIRMED:")) {
      const match = aiResponse.match(/SALE_CONFIRMED:\s*(.+?)\s*-\s*\$(\d+\.?\d*)/);
      if (match) {
        const itemName = match[1].trim();
        const price = parseFloat(match[2]);

        await storage.createSale({
          customerPhone,
          customerName,
          itemName,
          price,
          quantity: 1,
          totalAmount: price,
          paymentConfirmed: true,
          adminConfirmed: false,
        });

        return `Thank you for confirming your payment! Your order for ${itemName} has been recorded. Our team will verify and process it shortly. You'll receive a confirmation once approved.`;
      }
    }

    return aiResponse;
  } catch (error) {
    console.error("Error in AI assistant:", error);
    return "I apologize, but I'm having trouble processing your request right now. Please try again later.";
  }
}
