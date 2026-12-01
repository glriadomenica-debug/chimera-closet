# ChimeraCloset UI/UX Editorial Guidelines

## Visual Aesthetic: Haunting Dark Editorial

### Color Palette
- **Background**: Obsidian (`#0a0a0a`) with subtle grain texture
- **Primary Text**: Crisp white (`#ffffff`) with high contrast
- **Accent**: Crimson red (`#dc2626`) for CTAs and interactive states
- **Secondary**: Cool gray (`#6b7280`) for metadata and labels
- **Borders**: Charcoal (`#262626`) with subtle glow effects

### Typography
- **Headings**: `font-family: 'Playfair Display'` or `'Cinzel'` (serif, editorial)
- **Body**: `font-family: 'Inter'` or `'Space Grotesk'` (sans-serif, clean)
- **Sizes**: 
  - Hero: `text-5xl` (48px)
  - Section: `text-3xl` (30px)
  - Body: `text-base` (16px)
  - Metadata: `text-sm` (14px)

---

## Header & Control Bar

### City Input
- **Design**: Prominent search bar with quick preset buttons
- **Presets**: "Dili", "Tokyo", "London", "New York" as pill buttons
- **States**: 
  - Default: Border `#262626`
  - Focus: Border `#dc2626` with glow
  - Loading: Pulsing skeleton

### Mood Selector
- **Layout**: Horizontal card grid (4 cards, responsive to 2x2 on mobile)
- **Card Design**:
  - Background gradient matching mood palette
  - Icon/symbol (Gothic: 🦇, Street: ⚡, Calm: 🕊️, Romantic: 🌹)
  - Hover: Scale 1.05 with shadow
  - Selected: Crimson border + checkmark overlay

---

## Live Weather Banner

### Layout
```
┌─────────────────────────────────────────────┐
│ 🌤️  Tokyo  │  22°C Clear  │  💧 65%  │  💨 12 km/h  │  Target Warmth: ●●●○○  │
└─────────────────────────────────────────────┘
```

### Elements
- **Condition Icon**: Emoji or SVG weather icon
- **Temperature**: Large, bold numerals
- **Metadata**: Humidity, wind speed in smaller gray text
- **Target Warmth**: Visual dots (filled = required warmth level)

---

## Interactive Outfit Lookbook Grid

### Card Layout (Per Item)
```
┌─────────────────────────┐
│   [Fashion Image]       │
│                         │
│   CATEGORY              │
│   Item Name             │
│   Brand · $Price        │
│                         │
│   🎨 #hexcode  🔥●●○○○  │
│                         │
│   [ 🔒 Lock Item ]      │
└─────────────────────────┘
```

### Interactive States
- **Unlocked**: Border `#262626`, lock icon gray
- **Locked**: Border `#dc2626` with glow, lock icon red
- **Hover**: Card lifts with shadow, cursor pointer

### Re-roll Button
- **Position**: Below outfit grid, centered
- **Design**: Large crimson button with text "Re-roll Unlocked Pieces" + 🎲 icon
- **Behavior**: Disables if all items locked, shows loading spinner during generation

---

## Stylist Breakdown Panel

### Section: "Why This Outfit Works"
- **Color Harmony**: Progress bar showing harmony score (0-100%)
- **Weather Protection**: Badge (✅ Protected / ⚠️ Limited / ❌ Inadequate)
- **AI Rationale**: Natural language explanation in serif font, 2-3 sentences

Example:
> "This ensemble balances warmth with breathability—perfect for Tokyo's 22°C clear skies. The charcoal trench coat provides wind protection without overheating, while the burgundy turtleneck and black trousers create a sophisticated analogous palette. Leather boots add a grounding neutral, completing the Melancholic Gothic vision."

---

## Catalog Explorer

### Layout
- **Grid**: 3-4 columns on desktop, 2 on tablet, 1 on mobile
- **Card**: Minimal design with image, name, category badge, price
- **Filter Bar**: Category dropdown + mood tag checkboxes + warmth slider

### Add Item Modal
- **Trigger**: Floating crimson "+" button (bottom-right)
- **Form Fields**:
  - Name (text input)
  - Category (dropdown)
  - Color Hex (color picker + text input)
  - Warmth Level (1-5 radio buttons with 🔥 icons)
  - Water Resistant (checkbox)
  - Fabric (dropdown)
  - Mood Tags (multi-select chips)
  - Image URL (text input)
  - Price (number input)
  - Brand (text input)
- **Validation**: Client-side Zod validation with inline error messages
- **Submit**: Server Action with optimistic UI update

---

## Responsive Breakpoints

- **Mobile**: < 640px (single column, stacked mood cards)
- **Tablet**: 640-1024px (2 columns, horizontal weather banner)
- **Desktop**: > 1024px (3-4 columns, full editorial layout)

---

## Microinteractions

1. **Outfit Generation**: 
   - Fade-in animation for new items (stagger 100ms per category)
   - Particle effect on "Re-roll" button click

2. **Lock Toggle**: 
   - Icon rotates 15° and pulses when clicked
   - Haptic feedback (if supported)

3. **Weather Update**: 
   - Weather banner slides down from top when city changes
   - Temperature number animates from previous to new value

4. **Color Swatches**: 
   - Hover shows hex code tooltip
   - Click copies hex to clipboard with toast notification

---

## Accessibility (WCAG AA)

- **Contrast Ratios**: All text meets 4.5:1 minimum
- **Focus States**: Visible outlines on all interactive elements
- **Keyboard Navigation**: Tab order follows visual hierarchy
- **Screen Readers**: ARIA labels on icons, `alt` text on images
- **Motion**: Respect `prefers-reduced-motion` for animations
