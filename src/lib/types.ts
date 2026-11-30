import { Category } from '@prisma/client';

export type { Category };

export interface ClothingItem {
  id: string;
  name: string;
  category: Category;
  colorHex: string;
  warmthLevel: number;
  waterResistant: boolean;
  fabric: string;
  moodTags: string[];
  imageUrl: string;
  price: number;
  brand: string;
  createdAt: Date;
  updatedAt: Date;
}

export type Mood = 'Melancholic Gothic' | 'Energetic Street' | 'Minimalist Calm' | 'Dark Romantic';

export type WeatherCondition = 'clear' | 'rain' | 'snow';

export interface WeatherData {
  city: string;
  tempC: number;
  condition: WeatherCondition;
  humidity: number;
  windKmh: number;
}

export interface OutfitScores {
  colorHarmony: number;
  warmthMatch: number;
  moodAlignment: number;
}

export interface GeneratedOutfit {
  outfit: Partial<Record<Category, ClothingItem>>;
  scores: OutfitScores;
  rationale: string;
}

export interface GenerateOutfitInput {
  weather: WeatherData;
  mood: Mood;
  lockedItemIds: string[];
  catalogItems: ClothingItem[];
}

export interface HSL {
  h: number; // 0-360
  s: number; // 0-100
  l: number; // 0-100
}
