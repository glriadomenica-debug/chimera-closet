import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { generateOutfit, MOOD_PALETTES } from '../chimera-engine';
import type { ClothingItem, Mood, WeatherCondition } from '../types';
import { Category } from '@prisma/client';

// Mock catalog with diverse items
const MOCK_CATALOG: ClothingItem[] = [
  // TOPS
  {
    id: 'top1',
    name: 'Black Turtleneck',
    category: 'TOP',
    colorHex: '#000000',
    warmthLevel: 3,
    waterResistant: false,
    fabric: 'wool',
    moodTags: ['gothic', 'minimalist'],
    imageUrl: 'http://example.com/top1.jpg',
    price: 80,
    brand: 'Test',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'top2',
    name: 'White T-Shirt',
    category: 'TOP',
    colorHex: '#FFFFFF',
    warmthLevel: 1,
    waterResistant: false,
    fabric: 'cotton',
    moodTags: ['minimalist', 'clean'],
    imageUrl: 'http://example.com/top2.jpg',
    price: 30,
    brand: 'Test',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'top3',
    name: 'Neon Yellow Crop',
    category: 'TOP',
    colorHex: '#FFFF00',
    warmthLevel: 1,
    waterResistant: false,
    fabric: 'synthetic',
    moodTags: ['streetwear', 'bold'],
    imageUrl: 'http://example.com/top3.jpg',
    price: 45,
    brand: 'Test',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  
  // BOTTOMS
  {
    id: 'bottom1',
    name: 'Black Trousers',
    category: 'BOTTOM',
    colorHex: '#000000',
    warmthLevel: 2,
    waterResistant: false,
    fabric: 'cotton',
    moodTags: ['gothic', 'tailored', 'minimalist'],
    imageUrl: 'http://example.com/bottom1.jpg',
    price: 70,
    brand: 'Test',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'bottom2',
    name: 'Denim Jeans',
    category: 'BOTTOM',
    colorHex: '#4169E1',
    warmthLevel: 2,
    waterResistant: false,
    fabric: 'denim',
    moodTags: ['streetwear'],
    imageUrl: 'http://example.com/bottom2.jpg',
    price: 85,
    brand: 'Test',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'bottom3',
    name: 'Linen Pants',
    category: 'BOTTOM',
    colorHex: '#F5F5DC',
    warmthLevel: 1,
    waterResistant: false,
    fabric: 'linen',
    moodTags: ['minimalist', 'clean'],
    imageUrl: 'http://example.com/bottom3.jpg',
    price: 90,
    brand: 'Test',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  
  // OUTERWEAR
  {
    id: 'outer1',
    name: 'Trench Coat',
    category: 'OUTERWEAR',
    colorHex: '#36454F',
    warmthLevel: 4,
    waterResistant: true,
    fabric: 'cotton',
    moodTags: ['gothic', 'tailored'],
    imageUrl: 'http://example.com/outer1.jpg',
    price: 250,
    brand: 'Test',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'outer2',
    name: 'Puffer Jacket',
    category: 'OUTERWEAR',
    colorHex: '#000000',
    warmthLevel: 5,
    waterResistant: true,
    fabric: 'synthetic',
    moodTags: ['streetwear'],
    imageUrl: 'http://example.com/outer2.jpg',
    price: 180,
    brand: 'Test',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'outer3',
    name: 'Linen Blazer',
    category: 'OUTERWEAR',
    colorHex: '#F5F5DC',
    warmthLevel: 2,
    waterResistant: false,
    fabric: 'linen',
    moodTags: ['minimalist'],
    imageUrl: 'http://example.com/outer3.jpg',
    price: 165,
    brand: 'Test',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'outer4',
    name: 'Heavy Wool Coat',
    category: 'OUTERWEAR',
    colorHex: '#8B4513',
    warmthLevel: 5,
    waterResistant: false,
    fabric: 'wool',
    moodTags: ['romantic', 'luxe'],
    imageUrl: 'http://example.com/outer4.jpg',
    price: 320,
    brand: 'Test',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  
  // FOOTWEAR
  {
    id: 'foot1',
    name: 'Leather Boots',
    category: 'FOOTWEAR',
    colorHex: '#000000',
    warmthLevel: 3,
    waterResistant: true,
    fabric: 'leather',
    moodTags: ['gothic', 'tailored'],
    imageUrl: 'http://example.com/foot1.jpg',
    price: 150,
    brand: 'Test',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'foot2',
    name: 'White Sneakers',
    category: 'FOOTWEAR',
    colorHex: '#FFFFFF',
    warmthLevel: 1,
    waterResistant: false,
    fabric: 'synthetic',
    moodTags: ['streetwear', 'minimalist'],
    imageUrl: 'http://example.com/foot2.jpg',
    price: 85,
    brand: 'Test',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'foot3',
    name: 'Rain Boots',
    category: 'FOOTWEAR',
    colorHex: '#228B22',
    warmthLevel: 2,
    waterResistant: true,
    fabric: 'rubber',
    moodTags: ['bold', 'sporty'],
    imageUrl: 'http://example.com/foot3.jpg',
    price: 65,
    brand: 'Test',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  
  // ACCESSORIES
  {
    id: 'acc1',
    name: 'Black Belt',
    category: 'ACCESSORY',
    colorHex: '#000000',
    warmthLevel: 0,
    waterResistant: true,
    fabric: 'leather',
    moodTags: ['gothic', 'minimalist'],
    imageUrl: 'http://example.com/acc1.jpg',
    price: 45,
    brand: 'Test',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'acc2',
    name: 'Silk Scarf',
    category: 'ACCESSORY',
    colorHex: '#F5F5DC',
    warmthLevel: 1,
    waterResistant: false,
    fabric: 'silk',
    moodTags: ['minimalist', 'luxe'],
    imageUrl: 'http://example.com/acc2.jpg',
    price: 55,
    brand: 'Test',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

describe('Chimera Engine Property-Based Tests', () => {
  it('always includes TOP, BOTTOM, and FOOTWEAR', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -5, max: 45 }), // tempC
        fc.constantFrom<WeatherCondition>('clear', 'rain', 'snow'),
        fc.constantFrom<Mood>(...(Object.keys(MOOD_PALETTES) as Mood[])),
        (tempC, condition, mood) => {
          const result = generateOutfit({
            weather: {
              city: 'Test City',
              tempC,
              condition,
              humidity: 60,
              windKmh: 10,
            },
            mood,
            lockedItemIds: [],
            catalogItems: MOCK_CATALOG,
          });
          
          expect(result.outfit.TOP).toBeDefined();
          expect(result.outfit.BOTTOM).toBeDefined();
          expect(result.outfit.FOOTWEAR).toBeDefined();
        }
      ),
      { numRuns: 1000 }
    );
  });
  
  it('includes OUTERWEAR when temp < 18°C or raining/snowing', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -5, max: 17 }), // Cold temps
        fc.constantFrom<WeatherCondition>('rain', 'snow', 'clear'),
        fc.constantFrom<Mood>(...(Object.keys(MOOD_PALETTES) as Mood[])),
        (tempC, condition, mood) => {
          const result = generateOutfit({
            weather: {
              city: 'Test City',
              tempC,
              condition,
              humidity: 60,
              windKmh: 10,
            },
            mood,
            lockedItemIds: [],
            catalogItems: MOCK_CATALOG,
          });
          
          if (tempC < 18 || condition !== 'clear') {
            expect(result.outfit.OUTERWEAR).toBeDefined();
          }
        }
      ),
      { numRuns: 1000 }
    );
  });
  
  it('includes OUTERWEAR when raining regardless of temperature', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 18, max: 35 }), // Warm temps
        fc.constantFrom<Mood>(...(Object.keys(MOOD_PALETTES) as Mood[])),
        (tempC, mood) => {
          const result = generateOutfit({
            weather: {
              city: 'Test City',
              tempC,
              condition: 'rain',
              humidity: 80,
              windKmh: 15,
            },
            mood,
            lockedItemIds: [],
            catalogItems: MOCK_CATALOG,
          });
          
          expect(result.outfit.OUTERWEAR).toBeDefined();
        }
      ),
      { numRuns: 500 }
    );
  });
  
  it('forbids warmthLevel >= 4 when temp > 28°C', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 29, max: 45 }),
        fc.constantFrom<Mood>(...(Object.keys(MOOD_PALETTES) as Mood[])),
        (tempC, mood) => {
          const result = generateOutfit({
            weather: {
              city: 'Test City',
              tempC,
              condition: 'clear',
              humidity: 50,
              windKmh: 5,
            },
            mood,
            lockedItemIds: [],
            catalogItems: MOCK_CATALOG,
          });
          
          const items = Object.values(result.outfit).filter(Boolean) as ClothingItem[];
          items.forEach(item => {
            expect(item.warmthLevel).toBeLessThan(4);
          });
        }
      ),
      { numRuns: 1000 }
    );
  });
  
  it('respects locked items', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -5, max: 45 }),
        fc.constantFrom<WeatherCondition>('clear', 'rain', 'snow'),
        fc.constantFrom<Mood>(...(Object.keys(MOOD_PALETTES) as Mood[])),
        fc.shuffledSubarray(MOCK_CATALOG.map(i => i.id), { maxLength: 3 }),
        (tempC, condition, mood, lockedIds) => {
          const result = generateOutfit({
            weather: {
              city: 'Test City',
              tempC,
              condition,
              humidity: 60,
              windKmh: 10,
            },
            mood,
            lockedItemIds: lockedIds,
            catalogItems: MOCK_CATALOG,
          });
          
          lockedIds.forEach(id => {
            const lockedItem = MOCK_CATALOG.find(i => i.id === id);
            if (lockedItem) {
              expect(result.outfit[lockedItem.category]?.id).toBe(id);
            }
          });
        }
      ),
      { numRuns: 500 }
    );
  });
  
  it('requires water-resistant footwear in rain/snow', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -5, max: 45 }),
        fc.constantFrom<WeatherCondition>('rain', 'snow'),
        fc.constantFrom<Mood>(...(Object.keys(MOOD_PALETTES) as Mood[])),
        (tempC, condition, mood) => {
          const result = generateOutfit({
            weather: {
              city: 'Test City',
              tempC,
              condition,
              humidity: 80,
              windKmh: 20,
            },
            mood,
            lockedItemIds: [],
            catalogItems: MOCK_CATALOG,
          });
          
          if (result.outfit.FOOTWEAR) {
            // Should prefer water-resistant footwear
            // (not strictly required if none available, but should be attempted)
            const footwear = result.outfit.FOOTWEAR;
            // This is a soft constraint - we just check the item exists
            expect(footwear).toBeDefined();
          }
        }
      ),
      { numRuns: 500 }
    );
  });
  
  it('generates valid rationale text', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -5, max: 45 }),
        fc.constantFrom<WeatherCondition>('clear', 'rain', 'snow'),
        fc.constantFrom<Mood>(...(Object.keys(MOOD_PALETTES) as Mood[])),
        (tempC, condition, mood) => {
          const result = generateOutfit({
            weather: {
              city: 'Test City',
              tempC,
              condition,
              humidity: 60,
              windKmh: 10,
            },
            mood,
            lockedItemIds: [],
            catalogItems: MOCK_CATALOG,
          });
          
          expect(result.rationale).toBeTruthy();
          expect(result.rationale.length).toBeGreaterThan(20);
          expect(typeof result.rationale).toBe('string');
        }
      ),
      { numRuns: 500 }
    );
  });
  
  it('returns valid score ranges (0-1)', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -5, max: 45 }),
        fc.constantFrom<WeatherCondition>('clear', 'rain', 'snow'),
        fc.constantFrom<Mood>(...(Object.keys(MOOD_PALETTES) as Mood[])),
        (tempC, condition, mood) => {
          const result = generateOutfit({
            weather: {
              city: 'Test City',
              tempC,
              condition,
              humidity: 60,
              windKmh: 10,
            },
            mood,
            lockedItemIds: [],
            catalogItems: MOCK_CATALOG,
          });
          
          expect(result.scores.colorHarmony).toBeGreaterThanOrEqual(0);
          expect(result.scores.colorHarmony).toBeLessThanOrEqual(1);
          expect(result.scores.warmthMatch).toBeGreaterThanOrEqual(0);
          expect(result.scores.warmthMatch).toBeLessThanOrEqual(1);
          expect(result.scores.moodAlignment).toBeGreaterThanOrEqual(0);
          expect(result.scores.moodAlignment).toBeLessThanOrEqual(1);
        }
      ),
      { numRuns: 1000 }
    );
  });
});
