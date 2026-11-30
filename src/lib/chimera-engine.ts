import type {
  ClothingItem,
  Mood,
  GenerateOutfitInput,
  GeneratedOutfit,
  OutfitScores,
  Category,
} from './types';

import { colorHarmonyScore } from './color-harmony';

export const MOOD_PALETTES: Record<Mood, string[]> = {
  'Melancholic Gothic': ['gothic', 'dark', 'moody', 'oversized'],
  'Energetic Street': ['streetwear', 'bold', 'neon', 'sporty'],
  'Minimalist Calm': ['minimalist', 'neutral', 'clean', 'tailored'],
  'Dark Romantic': ['romantic', 'luxe', 'structured', 'vintage'],
};

/**
 * Map temperature to target warmth level (1-5 scale).
 */
export function temperatureToTargetWarmth(tempC: number): number {
  if (tempC < 10) return 5;
  if (tempC < 18) return 4;
  if (tempC < 24) return 3;
  if (tempC < 28) return 2;
  return 1;
}

/**
 * Calculate how well the outfit's total warmth matches the target.
 */
function calculateWarmthMatch(
  targetWarmth: number,
  outfit: ClothingItem[],
): number {
  const totalWarmth = outfit.reduce(
    (sum, item) => sum + item.warmthLevel,
    0,
  );

  const delta = Math.abs(targetWarmth - totalWarmth);

  return Math.max(0, 1 - delta * 0.15);
}

/**
 * Calculate mood alignment score for a single item.
 */
function moodAlignmentScore(item: ClothingItem, mood: Mood): number {
  const targetTags = MOOD_PALETTES[mood];
  const matches = item.moodTags.filter(tag => targetTags.includes(tag));

  return matches.length / targetTags.length;
}

/**
 * Generate natural language rationale for why the outfit works.
 */
function generateRationale(
  outfit: Partial<Record<Category, ClothingItem>>,
  weather: { tempC: number; condition: string; city: string },
  mood: Mood,
  scores: OutfitScores,
): string {
  const items = Object.values(outfit).filter(
    (item): item is ClothingItem => Boolean(item),
  );

  if (items.length === 0) {
    return 'Unable to generate a suitable outfit with the current constraints.';
  }

  const tempDesc =
    weather.tempC < 15
      ? 'chilly'
      : weather.tempC > 25
        ? 'warm'
        : 'moderate';

  const weatherDesc =
    weather.condition === 'rain'
      ? 'rainy'
      : weather.condition === 'snow'
        ? 'snowy'
        : 'clear';

  const colorDesc =
    scores.colorHarmony > 0.85
      ? 'creates a harmonious color palette'
      : scores.colorHarmony > 0.7
        ? 'balances complementary tones'
        : 'offers an eclectic mix';

  const hasOuterwear = items.some(
    item => item.category === 'OUTERWEAR',
  );

  const hasWaterResistant = items.some(item => item.waterResistant);

  const protectionDesc =
    hasWaterResistant && weather.condition !== 'clear'
      ? 'providing essential weather protection'
      : hasOuterwear && weather.tempC < 18
        ? 'offering ideal warmth layering'
        : 'maintaining comfort';

  const keyItem =
    items.find(item => item.category === 'OUTERWEAR') ||
    items.find(item => item.category === 'TOP');

  const keyPiece = keyItem
    ? `The ${keyItem.name.toLowerCase()}`
    : 'This ensemble';

  return `${keyPiece} ${colorDesc}—perfect for ${weather.city}'s ${tempDesc} ${weatherDesc} weather. This ${mood.toLowerCase()} look ${protectionDesc} while ${scores.moodAlignment > 0.5 ? 'staying true to' : 'capturing elements of'} the aesthetic vision.`;
}

/**
 * Main outfit generation engine using deterministic scoring.
 */
export function generateOutfit(
  input: GenerateOutfitInput,
): GeneratedOutfit {
  const { weather, mood, lockedItemIds, catalogItems } = input;

  // Determine required categories based on weather.
  // Rain and snow require outerwear regardless of temperature.
  const isBadWeather =
    weather.condition === 'rain' ||
    weather.condition === 'snow';

  const needsOuterwear =
    weather.tempC < 18 || isBadWeather;

  const requiredCategories: Category[] = [
    'TOP',
    'BOTTOM',
    'FOOTWEAR',
  ];

  if (needsOuterwear) {
    requiredCategories.push('OUTERWEAR');
  }

  // Respect the order of lockedItemIds.
  const lockedItems = lockedItemIds
    .map(id => catalogItems.find(item => item.id === id))
    .filter((item): item is ClothingItem => item !== undefined);

  // Preserve the first locked item in each category.
  const lockedByCategory = new Map<Category, ClothingItem>();

  lockedItems.forEach(item => {
  lockedByCategory.set(item.category, item);
  });

  // Filter candidates based on weather constraints.
  // Locked items are preserved even if they would normally be filtered out.
  const targetWarmth = temperatureToTargetWarmth(weather.tempC);

  const candidates = catalogItems.filter(item => {
    if (lockedItemIds.includes(item.id)) {
      return true;
    }

    // Avoid heavy items in hot weather.
    if (weather.tempC > 28 && item.warmthLevel >= 4 &&
      !(isBadWeather && item.category === 'OUTERWEAR')) {
        return false;
        }

    // Require water-resistant outerwear and footwear in rain or snow.
    if (
      isBadWeather &&
      (item.category === 'OUTERWEAR' ||
        item.category === 'FOOTWEAR') &&
      !item.waterResistant
    ) {
      return false;
    }

    return true;
  });

  // Build outfit with locked items first.
  const outfit: Partial<Record<Category, ClothingItem>> = {};

  lockedByCategory.forEach((item, category) => {
    outfit[category] = item;
  });

  // Fill remaining required categories using greedy scoring.
  for (const category of requiredCategories) {
    if (outfit[category]) {
      continue;
    }

    const categoryItems = candidates.filter(
      item => item.category === category,
    );

    if (categoryItems.length === 0) {
      continue;
    }

    const scored = categoryItems.map(item => {
      const testOutfit = [
        ...Object.values(outfit),
        item,
      ].filter((entry): entry is ClothingItem => Boolean(entry));

      const colors = testOutfit.map(entry => entry.colorHex);

      const colorScore = colorHarmonyScore(colors);
      const warmthScore = calculateWarmthMatch(
        targetWarmth,
        testOutfit,
      );
      const moodScore = moodAlignmentScore(item, mood);

      const totalScore =
        0.35 * colorScore +
        0.35 * warmthScore +
        0.3 * moodScore;

      return { item, score: totalScore };
    });

    scored.sort((a, b) => b.score - a.score);

    outfit[category] = scored[0].item;
  }

  // Optionally add an accessory if it improves harmony.
  if (!outfit.ACCESSORY) {
    const accessories = candidates.filter(
      item => item.category === 'ACCESSORY',
    );

    if (accessories.length > 0) {
      const currentItems = Object.values(outfit).filter(
        (item): item is ClothingItem => Boolean(item),
      );

      const currentColors = currentItems.map(item => item.colorHex);
      const currentHarmony = colorHarmonyScore(currentColors);

      const scoredAccessories = accessories.map(item => {
        const testColors = [...currentColors, item.colorHex];

        const harmonyWithAccessory =
          colorHarmonyScore(testColors);

        const moodScore = moodAlignmentScore(item, mood);

        return {
          item,
          harmonyDelta: harmonyWithAccessory - currentHarmony,
          moodScore,
        };
      });

      scoredAccessories.sort(
        (a, b) =>
          b.harmonyDelta +
          b.moodScore -
          (a.harmonyDelta + a.moodScore),
      );

      if (
        scoredAccessories[0] &&
        scoredAccessories[0].harmonyDelta >= -0.1
      ) {
        outfit.ACCESSORY = scoredAccessories[0].item;
      }
    }
  }

  // Calculate final scores.
  const finalItems = Object.values(outfit).filter(
    (item): item is ClothingItem => Boolean(item),
  );

  const finalColors = finalItems.map(item => item.colorHex);

  const scores: OutfitScores = {
    colorHarmony: colorHarmonyScore(finalColors),

    warmthMatch: calculateWarmthMatch(
      targetWarmth,
      finalItems,
    ),

    moodAlignment:
      finalItems.length > 0
        ? finalItems.reduce(
            (sum, item) => sum + moodAlignmentScore(item, mood),
            0,
          ) / finalItems.length
        : 0,
  };

  const rationale = generateRationale(
    outfit,
    weather,
    mood,
    scores,
  );

  return {
    outfit,
    scores,
    rationale,
  };
}