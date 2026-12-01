# ChimeraCloset Requirements Specification

## Project Overview
ChimeraCloset is a Frankenstein-inspired AI outfit generator that "stitches together" clothing items from a PostgreSQL catalog based on live weather, user mood, and fashion science (color theory + CLO warmth index).

---

## User Stories

### US-1: Weather-Aware City Lookup
**As a** fashion-conscious user  
**I want to** enter a city name and see live weather conditions  
**So that** the app generates outfits appropriate for the current climate.

**Acceptance Criteria (EARS):**
- **WHEN** the user enters a valid city name (e.g., "Tokyo")  
  **THEN** the system fetches current temperature (°C), weather condition (clear/rain/snow), humidity (%), and wind speed (km/h) from Open-Meteo API within 3 seconds.
  
- **IF** the Open-Meteo API is unreachable  
  **THEN** the system displays a fallback mock weather with a warning banner: "Using simulated weather data."

- **WHERE** the city name is ambiguous (e.g., "Portland")  
  **THEN** the system selects the first geocoding result and displays the full location name (e.g., "Portland, Oregon, USA").

---

### US-2: Mood Selection
**As a** user exploring different aesthetics  
**I want to** select a mood from predefined options  
**So that** the generated outfit matches my emotional and stylistic intent.

**Acceptance Criteria (EARS):**
- **WHEN** the user selects a mood card ("Melancholic Gothic", "Energetic Street", "Minimalist Calm", "Dark Romantic")  
  **THEN** the system highlights the selected card with a crimson border and checkmark overlay.

- **WHILE** a mood is selected  
  **THE SYSTEM SHALL** filter catalog items by matching `moodTags` and prioritize items with higher mood alignment scores.

- **IF** no mood is selected  
  **THEN** the system defaults to "Minimalist Calm."

---

### US-3: Deterministic Outfit Generation
**As a** user requesting an outfit  
**I want to** receive a complete, weather-appropriate ensemble  
**So that** I can trust the app's styling logic without random guesswork.

**Acceptance Criteria (EARS):**
- **WHEN** the user clicks "Generate Outfit" or "Re-roll Unlocked Pieces"  
  **THEN** the system returns exactly 1 item from each mandatory category (`TOP`, `BOTTOM`, `FOOTWEAR`) plus conditional `OUTERWEAR` (if temp < 18°C or raining) and optional `ACCESSORY`.

- **THE SYSTEM SHALL** enforce these invariants:
  1. **Color Harmony**: Max 3 dominant colors per outfit.
  2. **Weather Safety**: If temp < 18°C or raining, `OUTERWEAR` with `warmthLevel >= 3` and/or `waterResistant: true` is included.
  3. **Heat Safety**: If temp > 28°C, no items with `warmthLevel >= 4` are selected.

- **WHERE** multiple outfits score identically  
  **THEN** the system breaks ties by mood alignment score, then by water resistance (in rain), then by lower total price.

---

### US-4: Item Locking & Re-Rolling
**As a** user who loves specific pieces  
**I want to** lock items and regenerate only the unlocked slots  
**So that** I can iterate toward my perfect outfit without losing favorites.

**Acceptance Criteria (EARS):**
- **WHEN** the user clicks the "Lock Item" button on an outfit card  
  **THEN** the item card displays a crimson border with a filled lock icon, and the item ID is added to `lockedItemIds`.

- **WHEN** the user clicks "Re-roll Unlocked Pieces"  
  **THEN** the system regenerates the outfit using the same weather and mood inputs, but keeps locked items in their category slots.

- **IF** all 5 category slots are locked  
  **THEN** the "Re-roll" button is disabled with tooltip: "Unlock at least one item to re-roll."

---

### US-5: Stylist Rationale Explanation
**As a** user curious about fashion logic  
**I want to** see a natural-language explanation of why the outfit works  
**So that** I can learn color theory and weather-aware dressing.

**Acceptance Criteria (EARS):**
- **WHEN** an outfit is generated  
  **THEN** the system displays:
    1. **Color Harmony Score** (0-100%) with a progress bar.
    2. **Weather Protection Status** (badge: ✅ Protected / ⚠️ Limited / ❌ Inadequate).
    3. **Stylist Rationale** (2-3 sentences explaining color relationships, warmth balance, and mood alignment).

- **THE RATIONALE SHALL** reference specific item names, colors, and weather conditions.

---

### US-6: Catalog Management
**As a** power user building my wardrobe  
**I want to** browse the full catalog and add new clothing items  
**So that** the app generates outfits from my personal collection.

**Acceptance Criteria (EARS):**
- **WHEN** the user opens the Catalog Explorer  
  **THEN** the system displays all PostgreSQL items in a filterable grid (by category, mood tags, warmth level).

- **WHEN** the user clicks the "+" floating button and submits the Add Item form  
  **THEN** the system validates inputs with Zod, inserts the item into PostgreSQL via Server Action, and updates the catalog grid optimistically.

- **IF** the user enters an invalid `colorHex` (e.g., "not-a-color")  
  **THEN** the system displays an inline error: "Invalid hex format. Use #RRGGBB."

---

## Non-Functional Requirements

### Performance
- **NFR-1:** Outfit generation completes within 2 seconds (excluding API latency).
- **NFR-2:** Weather API calls are cached for 30 minutes per city.

### Reliability
- **NFR-3:** The system handles Open-Meteo API failures gracefully with mock data.
- **NFR-4:** All database writes use Prisma transactions to prevent partial updates.

### Security
- **NFR-5:** All API inputs are validated with Zod schemas before database queries.
- **NFR-6:** No user authentication required (public demo app).

### Testability
- **NFR-7:** Property-Based Tests verify outfit generation across 1,000+ randomized weather/mood combinations.

### Accessibility
- **NFR-8:** UI meets WCAG 2.1 AA standards (4.5:1 contrast, keyboard navigation, ARIA labels).

---

## Out of Scope (Phase 1)
- User accounts and saved outfits
- E-commerce integration (purchase links)
- Social sharing features
- Mobile native apps (web-only)
- Multi-language support (English only)
