# ChimeraCloset Implementation Tasks

## Phase 1: Project Setup
- [ ] Initialize Next.js 14 with TypeScript, Tailwind CSS, App Router
- [ ] Install dependencies: Prisma, Zod, fast-check, Vitest
- [ ] Configure `tsconfig.json` with strict mode
- [ ] Set up `.env.example` with `DATABASE_URL` placeholder
- [ ] Create `.gitignore` (exclude `.env`, `node_modules`, `.next`)

## Phase 2: Database & Seeding
- [ ] Create `prisma/schema.prisma` with `ClothingItem` model and `Category` enum
- [ ] Generate Prisma client: `npx prisma generate`
- [ ] Create `prisma/seed.ts` with 45 diverse items (9 per category)
- [ ] Ensure all items have valid `colorHex`, `warmthLevel` 1-5, mood tags, SVG placeholders
- [ ] Run seed: `npx prisma db seed`

## Phase 3: Kiro Agent Hook
- [ ] Create `/.kiro/hooks/validate-catalog.json` as file-save hook
- [ ] Hook validates: hex format regex `/^#[0-9A-Fa-f]{6}$/`, min 5 items/category
- [ ] Test hook by saving `seed.ts` with invalid data

## Phase 4: Backend Logic
- [ ] Create `src/lib/types.ts` with shared TypeScript interfaces
- [ ] Implement `src/lib/color-harmony.ts`: `hexToHSL()`, `colorHarmonyScore()`
- [ ] Implement `src/lib/weather.ts`: Open-Meteo geocoding + forecast with 30-min cache
- [ ] Implement `src/lib/chimera-engine.ts`: 
  - `temperatureToTargetWarmth()`
  - `moodAlignmentScore()`
  - `generateOutfit()` with locked items support
  - `generateRationale()` natural language generator
- [ ] Create `src/lib/validations.ts` with Zod schemas for API inputs

## Phase 5: API Routes & Server Actions
- [ ] Create `app/api/outfit/generate/route.ts` (POST handler)
- [ ] Create `app/api/catalog/route.ts` (GET handler)
- [ ] Create `app/actions/catalog.ts` Server Action: `createClothingItem()`
- [ ] Add error handling and Zod validation to all endpoints

## Phase 6: Property-Based Tests
- [ ] Create `src/lib/__tests__/chimera-engine.pbt.test.ts`
- [ ] Write 4 PBT suites:
  1. Mandatory categories always present
  2. OUTERWEAR required when temp < 18°C or raining
  3. No `warmthLevel >= 4` when temp > 28°C
  4. Locked items respected
- [ ] Run tests: `npm test` (1,000+ runs)

## Phase 7: Frontend UI - Layout & Header
- [ ] Create `app/layout.tsx` with dark background, Tailwind config
- [ ] Create `app/page.tsx` as main outfit generator page
- [ ] Create `components/Header.tsx`: City input + quick presets + mood selector cards
- [ ] Style mood cards with gradients, icons, hover states

## Phase 8: Frontend UI - Weather Banner
- [ ] Create `components/WeatherBanner.tsx`: Display temp, condition, humidity, wind, target warmth
- [ ] Add weather condition emoji/SVG icons
- [ ] Add target warmth visual dots (filled/unfilled)

## Phase 9: Frontend UI - Outfit Grid
- [ ] Create `components/OutfitCard.tsx`: Display item image, name, category, color swatch, warmth badge, price
- [ ] Add "Lock Item" toggle button with crimson border state
- [ ] Create `components/OutfitGrid.tsx`: 5-card grid for OUTERWEAR, TOP, BOTTOM, FOOTWEAR, ACCESSORY
- [ ] Add "Re-roll Unlocked Pieces" button (disabled if all locked)

## Phase 10: Frontend UI - Stylist Panel
- [ ] Create `components/StylistPanel.tsx`: Color harmony progress bar, weather badge, rationale text
- [ ] Style rationale in serif font (Playfair Display or Cinzel)

## Phase 11: Frontend UI - Catalog Explorer
- [ ] Create `components/CatalogModal.tsx`: Filterable grid of all items
- [ ] Add filters: category dropdown, mood tag checkboxes, warmth slider
- [ ] Create floating "+" button to open modal
- [ ] Create Add Item form with Zod validation and Server Action submit

## Phase 12: Interactivity & State Management
- [ ] Implement client-side state: selected city, mood, locked item IDs, current outfit
- [ ] Add loading states: skeleton UI during outfit generation
- [ ] Add error boundaries and toast notifications
- [ ] Implement fade-in animations for outfit cards (stagger 100ms)

## Phase 13: Responsive Design
- [ ] Test mobile layout (single column, stacked mood cards)
- [ ] Test tablet layout (2 columns)
- [ ] Test desktop layout (3-4 columns)
- [ ] Add `prefers-reduced-motion` media query for animations

## Phase 14: Accessibility Audit
- [ ] Verify 4.5:1 contrast ratios (WCAG AA)
- [ ] Add ARIA labels to icons and buttons
- [ ] Test keyboard navigation (Tab, Enter, Space)
- [ ] Add `alt` text to all images
- [ ] Test with screen reader (NVDA/VoiceOver)

## Phase 15: Final Polish
- [ ] Run `npm run build` and fix TypeScript errors
- [ ] Run all tests: `npm test`
- [ ] Test offline fallback weather
- [ ] Verify all 45 seed items render without broken images
- [ ] Clean up console logs

## Phase 16: Documentation
- [ ] Write `README.md` with setup instructions, Mermaid diagram, Kiro usage section
- [ ] Add MIT `LICENSE` file
- [ ] Ensure `/.kiro/specs`, `/.kiro/steering`, `/.kiro/hooks` are NOT in `.gitignore`
- [ ] Create `.env.example` with `DATABASE_URL` and Open-Meteo notes

## Phase 17: Submission Prep
- [ ] Final build: `npm run build`
- [ ] Create demo video or screenshots
- [ ] Push to GitHub with all Kiro artifacts
- [ ] Verify repository structure matches hackathon requirements
