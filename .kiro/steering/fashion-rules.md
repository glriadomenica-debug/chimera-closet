# ChimeraCloset Fashion Rules Engine

## Color Theory (Deterministic)

### Three-Color Harmony Maximum
Every generated outfit must contain **at most 3 dominant colors**:
1. **Neutral Base** (black, white, gray, beige, navy)
2. **Primary Color** (the dominant fashion statement)
3. **Complementary or Analogous Accent**

### HSL Color Distance Calculation
```typescript
// Convert hex to HSL, calculate hue distance
function colorHarmonyScore(colors: string[]): number {
  // Complementary: 150° ≤ Δhue ≤ 210° → score 0.9-1.0
  // Analogous: 15° ≤ Δhue ≤ 45° → score 0.8-0.95
  // Triadic: 105° ≤ Δhue ≤ 135° → score 0.7-0.85
  // Clashing: Δhue < 15° or random distances → score 0.3-0.6
}
```

### Color Extraction Priority
1. `OUTERWEAR` color (if present and not locked)
2. `TOP` color (always present)
3. `BOTTOM` color (always present)
4. `ACCESSORY` color (if distinct from above)

---

## Weather & CLO Warmth Index

### Temperature Thresholds
- **Cold (< 18°C)**: `OUTERWEAR` **required**, `warmthLevel >= 3` prioritized
- **Moderate (18-28°C)**: `warmthLevel 2-3` preferred, `OUTERWEAR` optional
- **Hot (> 28°C)**: `warmthLevel >= 4` **forbidden**, breathable fabrics only (cotton, linen)

### Precipitation Rules
- **Raining or Snowing**: `waterResistant: true` items mandatory for `OUTERWEAR` and `FOOTWEAR`
- **Clear**: No water resistance constraint

### Warmth Delta Formula
```typescript
function calculateWarmthMatch(
  targetWarmth: number, // Derived from temperature
  outfitWarmth: number  // Sum of item warmthLevels
): number {
  const delta = Math.abs(targetWarmth - outfitWarmth);
  return Math.max(0, 1 - delta * 0.15); // Penalty 0.15 per unit mismatch
}
```

---

## Mood Mapping (Deterministic Palettes)

### Melancholic Gothic
- **Colors**: Black, deep burgundy, charcoal, midnight purple
- **Silhouettes**: Oversized coats, flowy layers, ankle boots
- **Fabrics**: Velvet, wool, leather

### Energetic Street
- **Colors**: Neon accents, bold primaries (red, electric blue, yellow), white
- **Silhouettes**: Cropped fits, sneakers, bomber jackets
- **Fabrics**: Cotton, denim, synthetic blends

### Minimalist Calm
- **Colors**: Cream, oat, soft gray, muted pastels
- **Silhouettes**: Clean lines, tailored fits, loafers
- **Fabrics**: Linen, cotton, cashmere

### Dark Romantic
- **Colors**: Deep wine, forest green, black, rose gold accents
- **Silhouettes**: Structured blazers, midi skirts, heeled boots
- **Fabrics**: Silk, satin, tweed

### Mood Tag Scoring
```typescript
function moodScore(item: ClothingItem, mood: Mood): number {
  const matchingTags = item.moodTags.filter(tag => 
    moodPalettes[mood].includes(tag)
  );
  return matchingTags.length / moodPalettes[mood].length;
}
```

---

## Item Category Requirements

### Mandatory Categories
- `TOP` (always)
- `BOTTOM` (always)
- `FOOTWEAR` (always)

### Conditional Categories
- `OUTERWEAR` (required if temp < 18°C OR raining/snowing)
- `ACCESSORY` (optional, adds +10% to final score if mood-aligned)

---

## Deterministic Scoring Formula

```typescript
finalScore = 
  0.35 * colorHarmonyScore +
  0.35 * warmthMatchScore +
  0.20 * moodAlignmentScore +
  0.10 * accessoryBonusScore
```

### Tie-Breaking
If multiple outfits have identical scores:
1. Prefer outfit with higher `moodAlignmentScore`
2. Prefer outfit with water-resistant items in rain
3. Prefer outfit with lower total price (budget-friendly)
