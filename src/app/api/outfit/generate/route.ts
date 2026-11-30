import { NextRequest, NextResponse } from 'next/server';
import { generateOutfitSchema } from '@/lib/validations';
import { fetchWeather } from '@/lib/weather';
import { generateOutfit } from '@/lib/chimera-engine';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validation = generateOutfitSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validation.error.flatten() },
        { status: 400 }
      );
    }
    
    const { city, mood, lockedItemIds } = validation.data;
    
    // Fetch weather
    const weather = await fetchWeather(city);
    
    // Fetch catalog items
    const catalogItems = await prisma.clothingItem.findMany();
    
    // Generate outfit
    const result = generateOutfit({
      weather,
      mood,
      lockedItemIds,
      catalogItems,
    });
    
    return NextResponse.json({
      weather,
      outfit: result.outfit,
      scores: result.scores,
      rationale: result.rationale,
    });
  } catch (error) {
    console.error('Outfit generation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
