# NeoBiz AI Chat - Design Guidelines

## Design Approach

**Selected Approach:** Design System (Modern SaaS)  
**Primary References:** Linear, Vercel Dashboard, Supabase  
**Rationale:** Utility-focused productivity tool requiring clean, efficient interface with strong information architecture for business users managing AI chat configurations.

## Core Design Elements

### A. Color Palette

**Light Mode:**
- Background: 0 0% 100% (pure white)
- Surface: 240 5% 96% (soft gray)
- Border: 240 6% 90%
- Text Primary: 240 10% 10%
- Text Secondary: 240 5% 45%
- Primary Brand: 210 100% 50% (vibrant blue - trust & tech)
- Success: 142 76% 36% (payment confirmations)
- Warning: 38 92% 50% (pending actions)
- Danger: 0 84% 60% (disconnect states)

**Dark Mode:**
- Background: 240 10% 8%
- Surface: 240 8% 12%
- Border: 240 6% 20%
- Text Primary: 0 0% 98%
- Text Secondary: 240 5% 65%
- Primary Brand: 210 100% 60%
- Success: 142 70% 45%
- Warning: 38 95% 60%
- Danger: 0 80% 65%

### B. Typography

**Font Families:**
- Primary: 'Inter', sans-serif (UI elements, forms)
- Monospace: 'JetBrains Mono', monospace (API keys, session IDs)

**Scale:**
- Headings: font-bold text-2xl to text-4xl
- Body: text-sm to text-base (14-16px)
- Labels: text-xs to text-sm font-medium
- Code/Technical: text-xs font-mono

### C. Layout System

**Spacing Primitives:** Tailwind units of 1, 2, 4, 6, 8, 12, 16  
**Grid:** Sidebar navigation (w-64) + main content area (flex-1)  
**Container:** max-w-7xl mx-auto px-4 to px-8  
**Card Spacing:** p-6 to p-8 with gap-6 between sections

### D. Component Library

**Navigation:**
- Fixed sidebar with logo at top, navigation items with icons (Heroicons), toggle switch for AI enable/disable at bottom
- Active state: subtle background (surface color) + primary text color
- Mobile: Collapsible hamburger menu

**Dashboard Layout:**
- Multi-step configuration wizard OR tabbed interface
- Sections: Connection, API Setup, AI Configuration, Products, Sales & Payments
- Progress indicator showing completion status

**Connection Section:**
- Large card with centered QR code display (400x400px placeholder)
- "Connect" button generating session ID
- Status badge (Connected/Disconnected) with pulsing indicator
- Pairing code input as alternative method

**Form Components:**
- Input fields with floating labels
- Textareas with character counters for instructions
- File upload zone with drag-and-drop (dashed border, hover state)
- Select dropdowns with search functionality
- Toggle switches (iOS-style) for enable/disable

**Product Management:**
- Excel upload dropzone with file preview
- Editable data table with columns: Product Name, Description, Price, Stock
- Add/Edit/Delete row actions
- Export to Excel button

**Sales Dashboard:**
- Three-column table: Item & Price | Payment Status | Confirmation
- Status badges: Pending (yellow), Confirmed (green)
- Checkbox for admin confirmation
- Download Excel report button (outline variant)
- Real-time updates indicator

**Buttons:**
- Primary: Solid background with primary color
- Secondary: Outline variant on surfaces (not on images)
- Destructive: Red for disconnect/delete actions
- Icon buttons for table actions

**Cards:**
- Rounded corners (rounded-lg to rounded-xl)
- Subtle shadows (shadow-sm)
- Border on light mode, no border on dark mode

**Data Display:**
- Monospace font for API keys, session IDs
- Copy-to-clipboard buttons with success feedback
- Expandable sections for lengthy content

### E. Animations

**Minimal & Purposeful:**
- Connection status: Gentle pulse on "connecting" state
- Success states: Checkmark animation on confirmation
- Page transitions: Subtle fade (100ms)
- No distracting decorative animations

## Page Structure

**Landing/Marketing Page** (if needed):
- Hero: Bold headline "WhatsApp AI Assistant for Business Owners" with connection screenshot
- Features: 3-column grid showcasing QR connection, AI customization, sales tracking
- CTA: "Get Started Free" leading to dashboard

**Dashboard Application:**
- Persistent sidebar navigation
- Main content area with section cards
- Top bar: Business name display, dark mode toggle, user menu
- Footer: Turso connection status, API usage stats

## Accessibility & Responsiveness

- Mobile: Stack all multi-column layouts to single column
- Tablet: 2-column layouts where appropriate
- Desktop: Full multi-column experience
- Consistent dark mode across ALL inputs, textareas, and form fields
- Focus states with visible outlines (ring-2 ring-primary)
- Proper ARIA labels for toggle switches and status indicators

## Images

**Dashboard Screenshots:**
- WhatsApp chat interface mockup showing AI responses (place in Features section)
- QR code connection flow visualization (place in Connection section)
- Sales dashboard with sample data (place in Sales section)

**No large hero image** - this is a utility-focused application prioritizing functionality over visual marketing.

## Special Considerations

- API key input: Masked by default with reveal toggle
- Excel file validation: Show format requirements clearly
- Real-time status updates: WebSocket connection indicator
- Empty states: Helpful illustrations with guidance text
- Error states: Clear, actionable error messages with retry options