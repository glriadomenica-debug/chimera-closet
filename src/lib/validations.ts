import { z } from 'zod';

export const generateOutfitSchema = z.object({
  city: z.string().min(1, 'City name is required'),
  mood: z.enum(['Melancholic Gothic', 'Energetic Street', 'Minimalist Calm', 'Dark Romantic']),
  lockedItemIds: z.array(z.string()).default([]),
});

export const createClothingItemSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  category: z.enum(['TOP', 'BOTTOM', 'OUTERWEAR', 'FOOTWEAR', 'ACCESSORY']),
  colorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color format (use #RRGGBB)'),
  warmthLevel: z.number().int().min(1).max(5),
  waterResistant: z.boolean().default(false),
  fabric: z.string().min(1, 'Fabric is required'),
  moodTags: z.array(z.string()).min(1, 'At least one mood tag is required'),
  imageUrl: z.string().url('Invalid image URL'),
  price: z.number().positive('Price must be positive'),
  brand: z.string().min(1, 'Brand is required'),
});

export type GenerateOutfitInput = z.infer<typeof generateOutfitSchema>;
export type CreateClothingItemInput = z.infer<typeof createClothingItemSchema>;
