'use server';

import { revalidatePath } from 'next/cache';
import { createClothingItemSchema } from '@/lib/validations';
import { prisma } from '@/lib/prisma';

export async function createClothingItem(formData: FormData) {
  try {
    const data = {
      name: formData.get('name'),
      category: formData.get('category'),
      colorHex: formData.get('colorHex'),
      warmthLevel: Number(formData.get('warmthLevel')),
      waterResistant: formData.get('waterResistant') === 'true',
      fabric: formData.get('fabric'),
      moodTags: JSON.parse(formData.get('moodTags') as string),
      imageUrl: formData.get('imageUrl'),
      price: Number(formData.get('price')),
      brand: formData.get('brand'),
    };
    
    const validation = createClothingItemSchema.safeParse(data);
    
    if (!validation.success) {
      return {
        success: false,
        error: validation.error.flatten().fieldErrors,
      };
    }
    
    const item = await prisma.clothingItem.create({
      data: validation.data,
    });
    
    revalidatePath('/');
    
    return { success: true, item };
  } catch (error) {
    console.error('Create item error:', error);
    return {
      success: false,
      error: { _form: ['Failed to create item'] },
    };
  }
}
