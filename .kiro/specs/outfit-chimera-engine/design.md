# ChimeraCloset Design Specification

## System Architecture

```mermaid
graph TD
    A[Next.js Frontend] --> B[Route Handlers /api/*]
    A --> C[Server Actions]
    B --> D[Chimera Engine]
    C --> D
    D --> E[Prisma ORM]
    E --> F[PostgreSQL]
    D --> G[Weather Service]
    G --> H[Open-Meteo API]
    D --> I[Color Harmony Module]
    
    style A fill:#dc2626
    style D fill:#0a0a0a,stroke:#dc2626
    style F fill:#336791
```

---

## Database Schema (Prisma)

```prisma
model ClothingItem {
  id              String   @id @default(cuid())
  name            String
  category        Category
  colorHex        String   // e.g., "#2C3E50"
  warmthLevel     Int      // 1-5 (1=light, 5=heavy)
  waterResistant  Boolean  @default(false)
  fabric          String   // e.g., "wool", "cotton", "leather"
  moodTags        String[] // e.g., ["gothic", "minimalist"]
  imageUrl        String
  price           Float
  brand           String
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

enum Category {
  TOP
  BOTTOM
  OUTERWEAR
  FOOTWEAR
  ACCESSORY
}
```

### Design Rationale
- **`cuid()`**: Collision-resistant IDs for distributed systems.
- **`String[]` for `moodTags`**: PostgreSQL array type for flexible multi-tag filtering.
- **`colorHex`**: Single dominant color per item (no multi-color items in Phase 1).
- **`warmthLevel` 1-5**: Maps to CLO insulation index (1 CLO ≈ warmthLevel 3).

---

## Core Algorithms

### 1. HSL Color Harmony Scoring

```typescript
interface HSL {
  h: number; // Hue: 0-360°
  s: number; // Saturation: 0-100%
  l: number; // Lightness: 0-100%
}

function hexToHSL(hex: string): HSL {
  // Convert #RRGGBB to HSL via RGB intermediate
}

function calculateHueDelta(h1: number, h2: number): number {
  const delta = Math.abs(h1 - h2);
  return Math.min(delta, 360 - delta); // Shortest circular distance
}

function colorHarmonyScore(hexColors: string[]): number {
  const hslColors = hexColors.map(hexToHSL);
  
  // Identify neutral base (lightness < 20% or > 80%, saturation < 15%)
  const neutrals = hslColors.filter(c => 
    (c.l < 20 || c.l > 80) && c.s < 15
  );
  const vibrant = hslColors.filter(c => 
    !neutrals.includes(c)
  );
  
  if (vibrant.length > 3) return 0.2; // Too many colors
  
  if (vibrant.length === 2) {
    const delta = calculateHueDelta(vibrant[0].h, vibrant[1].h);
    if (delta >= 150 && delta <= 210) return 0.95; // Complementary
    if (delta >= 15 && delta <= 45) return 0.90;   // Analogous
    if (delta >= 105 && delta <= 135) return 0.80; // Triadic
    return 0.50; // Clashing
  }
  
  if (vibrant.length === 3) {
    // Check if triadic (3 colors ~120° apart)
    const deltas = [
      calculateHueDelta(vibrant[0].h, vibrant[1].h),
      calculateHueDelta(vibrant[1].h, vibrant[2].h),
      calculateHueDelta(vibrant[2].h, vibrant[0].h),
    ];
    const isTriadic = deltas.every(d => d >= 100 && d <= 140);
    return isTriadic ? 0.85 : 0.60;
  }
  
  return 0.70; // Monochromatic or single color
}
```

---

### 2. Weather Warmth Delta Formula

```typescript
function temperatureToTargetWarmth(tempC: number): number {
  if (tempC < 10) return 5; // Heavy layering
  if (tempC < 18) return 4;
  if (tempC < 24) return 3;
  if (tempC < 28) return 2;
  return 1; // Light, breathable
}

function calculateWarmthMatch(
  targetWarmth: number,
  outfit: ClothingItem[]
): number {
  const totalWarmth = outfit.reduce((sum, item) => 
    sum + item.warmthLevel, 0
  );
  const delta = Math.abs(targetWarmth - totalWarmth);
  return Math.max(0, 1 - delta * 0.15); // -15% per unit mismatch
}
```

---

### 3. Mood Alignment Scoring

```typescript
const MOOD_PALETTES = {
  "Melancholic Gothic": ["gothic", "dark", "moody", "oversized"],
  "Energetic Street": ["streetwear", "bold", "neon", "sporty"],
  "Minimalist Calm": ["minimalist", "neutral", "clean", "tailored"],
  "Dark Romantic": ["romantic", "luxe", "structured", "vintage"],
} as const;

function moodAlignmentScore(
  item: ClothingItem,
  mood: keyof typeof MOOD_PALETTES
): number {
  const targetTags = MOOD_PALETTES[mood];
  const matches = item.moodTags.filter(tag => 
    targetTags.includes(tag)
  );
  return matches.length / targetTags.length;
}
```

---

### 4. Chimera Engine: Outfit Generation

```typescript
interface GenerateOutfitInput {
  weather: {
    tempC: number;
    condition: "clear" | "rain" | "snow";
  };
  mood: keyof typeof MOOD_PALETTES;
  lockedItemIds: string[];
  catalogItems: ClothingItem[];
}

function generateOutfit(input: GenerateOutfitInput): {
  outfit: Record<Category, ClothingItem>;
  scores: {
    colorHarmony: number;
    warmthMatch: number;
    moodAlignment: number;
  };
  rationale: string;
} {
  const { weather, mood, lockedItemIds, catalogItems } = input;
  
  // 1. Determine required categories
  const needsOuterwear = weather.tempC < 18 || weather.condition !== "clear";
  const requiredCategories: Category[] = ["TOP", "BOTTOM", "FOOTWEAR"];
  if (needsOuterwear) requiredCategories.push("OUTERWEAR");
  
  // 2. Lock items by category
  const lockedItems = catalogItems.filter(item => 
    lockedItemIds.includes(item.id)
  );
  const lockedByCategory = new Map<Category, ClothingItem>();
  lockedItems.forEach(item => lockedByCategory.set(item.category, item));
  
  // 3. Filter candidates
  const targetWarmth = temperatureToTargetWarmth(weather.tempC);
  let candidates = catalogItems.filter(item => {
    if (weather.tempC > 28 && item.warmthLevel >= 4) return false; // Too hot
    if (weather.condition !== "clear" && 
        (item.category === "OUTERWEAR" || item.category === "FOOTWEAR") &&
        !item.waterResistant) return false;
    return true;
  });
  
  // 4. Combinatorial scoring (simplified greedy for demo)
  const outfit: Record<string, ClothingItem> = {};
  
  for (const category of requiredCategories) {
    if (lockedByCategory.has(category)) {
      outfit[category] = lockedByCategory.get(category)!;
    } else {
      const categoryItems = candidates.filter(i => i.category === category);
      // Score each item in context of current partial outfit
      const scored = categoryItems.map(item => {
        const testOutfit = [...Object.values(outfit), item];
        const colors = testOutfit.map(i => i.colorHex);
        const colorScore = colorHarmonyScore(colors);
        const warmthScore = calculateWarmthMatch(targetWarmth, testOutfit);
        const moodScore = moodAlignmentScore(item, mood);
        const totalScore = 0.35 * colorScore + 0.35 * warmthScore + 0.30 * moodScore;
        return { item, score: totalScore };
      });
      scored.sort((a, b) => b.score - a.score);
      outfit[category] = scored[0].item;
    }
  }
  
  // 5. Optional ACCESSORY
  if (!lockedByCategory.has("ACCESSORY")) {
    const accessories = candidates.filter(i => i.category === "ACCESSORY");
    if (accessories.length > 0) {
      const testOutfit = [...Object.values(outfit), accessories[0]];
      const colors = testOutfit.map(i => i.colorHex);
      if (colorHarmonyScore(colors) > 0.65) {
        outfit["ACCESSORY"] = accessories[0];
      }
    }
  }
  
  // 6. Final scores
  const finalColors = Object.values(outfit).map(i => i.colorHex);
  const scores = {
    colorHarmony: colorHarmonyScore(finalColors),
    warmthMatch: calculateWarmthMatch(targetWarmth, Object.values(outfit)),
    moodAlignment: Object.values(outfit).reduce((sum, item) => 
      sum + moodAlignmentScore(item, mood), 0
    ) / Object.values(outfit).length,
  };
  
  // 7. Generate rationale
  const rationale = generateRationale(outfit, weather, mood, scores);
  
  return { outfit, scores, rationale };
}
```

---

## Property-Based Testing Invariants

Using `fast-check` library:

```typescript
import fc from "fast-check";

describe("Chimera Engine PBT", () => {
  it("always includes TOP, BOTTOM, FOOTWEAR", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -5, max: 45 }), // tempC
        fc.constantFrom("clear", "rain", "snow"),
        fc.constantFrom(...Object.keys(MOOD_PALETTES)),
        (tempC, condition, mood) => {
          const outfit = generateOutfit({
            weather: { tempC, condition },
            mood,
            lockedItemIds: [],
            catalogItems: MOCK_CATALOG,
          });
          
          expect(outfit.outfit).toHaveProperty("TOP");
          expect(outfit.outfit).toHaveProperty("BOTTOM");
          expect(outfit.outfit).toHaveProperty("FOOTWEAR");
        }
      ),
      { numRuns: 1000 }
    );
  });
  
  it("includes OUTERWEAR when temp < 18°C or raining", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -5, max: 17 }), // Cold temps
        fc.constantFrom("rain", "snow", "clear"),
        fc.constantFrom(...Object.keys(MOOD_PALETTES)),
        (tempC, condition, mood) => {
          const outfit = generateOutfit({
            weather: { tempC, condition },
            mood,
            lockedItemIds: [],
            catalogItems: MOCK_CATALOG,
          });
          
          if (tempC < 18 || condition !== "clear") {
            expect(outfit.outfit).toHaveProperty("OUTERWEAR");
          }
        }
      ),
      { numRuns: 1000 }
    );
  });
  
  it("forbids warmthLevel >= 4 when temp > 28°C", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 29, max: 45 }),
        fc.constantFrom("clear"),
        fc.constantFrom(...Object.keys(MOOD_PALETTES)),
        (tempC, condition, mood) => {
          const outfit = generateOutfit({
            weather: { tempC, condition },
            mood,
            lockedItemIds: [],
            catalogItems: MOCK_CATALOG,
          });
          
          Object.values(outfit.outfit).forEach(item => {
            expect(item.warmthLevel).toBeLessThan(4);
          });
        }
      ),
      { numRuns: 1000 }
    );
  });
  
  it("respects locked items", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -5, max: 45 }),
        fc.constantFrom("clear", "rain", "snow"),
        fc.constantFrom(...Object.keys(MOOD_PALETTES)),
        fc.array(fc.constantFrom(...MOCK_CATALOG.map(i => i.id)), { maxLength: 3 }),
        (tempC, condition, mood, lockedIds) => {
          const outfit = generateOutfit({
            weather: { tempC, condition },
            mood,
            lockedItemIds: lockedIds,
            catalogItems: MOCK_CATALOG,
          });
          
          lockedIds.forEach(id => {
            const lockedItem = MOCK_CATALOG.find(i => i.id === id);
            if (lockedItem) {
              expect(outfit.outfit[lockedItem.category].id).toBe(id);
            }
          });
        }
      ),
      { numRuns: 500 }
    );
  });
});
```

---

## API Contracts

### POST /api/outfit/generate

**Request Body:**
```json
{
  "city": "Tokyo",
  "mood": "Melancholic Gothic",
  "lockedItemIds": ["clx123abc", "clx456def"]
}
```

**Response (200):**
```json
{
  "weather": {
    "city": "Tokyo, Japan",
    "tempC": 22,
    "condition": "clear",
    "humidity": 65,
    "windKmh": 12
  },
  "outfit": {
    "OUTERWEAR": { "id": "...", "name": "Charcoal Trench", ... },
    "TOP": { ... },
    "BOTTOM": { ... },
    "FOOTWEAR": { ... },
    "ACCESSORY": { ... }
  },
  "scores": {
    "colorHarmony": 0.92,
    "warmthMatch": 0.88,
    "moodAlignment": 0.85
  },
  "rationale": "This ensemble balances warmth with breathability..."
}
```

### GET /api/catalog

**Response (200):**
```json
{
  "items": [
    {
      "id": "clx123abc",
      "name": "Burgundy Turtleneck",
      "category": "TOP",
      "colorHex": "#7C2E3D",
      "warmthLevel": 3,
      "waterResistant": false,
      "fabric": "wool",
      "moodTags": ["gothic", "minimalist"],
      "imageUrl": "/images/burgundy-turtleneck.svg",
      "price": 89.99,
      "brand": "Chimera Co."
    }
  ]
}
```

---

## Weather API Integration (Open-Meteo)

### Geocoding Request
```
GET https://geocoding-api.open-meteo.com/v1/search?name=Tokyo&count=1
```

**Response:**
```json
{
  "results": [
    { "name": "Tokyo", "country": "Japan", "latitude": 35.6895, "longitude": 139.6917 }
  ]
}
```

### Weather Forecast Request
```
GET https://api.open-meteo.com/v1/forecast?latitude=35.6895&longitude=139.6917&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m
```

**Response:**
```json
{
  "current": {
    "temperature_2m": 22.1,
    "relative_humidity_2m": 65,
    "weather_code": 0,
    "wind_speed_10m": 12.3
  }
}
```

**Weather Code Mapping:**
- `0`: Clear
- `1-3`: Partly cloudy → "clear"
- `51-67`: Rain → "rain"
- `71-77`: Snow → "snow"

### Fallback Mock Weather
```typescript
const FALLBACK_WEATHER = {
  city: "Unknown Location",
  tempC: 20,
  condition: "clear" as const,
  humidity: 60,
  windKmh: 10,
};
```

---

## Security Considerations

1. **Input Validation**: All API inputs validated with Zod before Prisma queries.
2. **SQL Injection**: Prevented by Prisma's parameterized queries.
3. **XSS**: React escapes JSX content automatically; use `dangerouslySetInnerHTML` only for sanitized markdown.
4. **Rate Limiting**: Not implemented in Phase 1 (public demo).
5. **Environment Variables**: `DATABASE_URL` stored in `.env`, never committed.

---

## Performance Optimizations

1. **Weather Caching**: Cache Open-Meteo responses for 30 minutes using in-memory Map.
2. **Database Indexing**: Index `category` and `moodTags` columns for faster filtering.
3. **Lazy Loading**: Use Next.js dynamic imports for Catalog Explorer modal.
4. **Image Optimization**: Use SVG placeholders or Next.js `<Image>` component with blur-up.
