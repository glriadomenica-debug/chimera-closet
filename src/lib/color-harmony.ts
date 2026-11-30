import type { HSL } from './types';

/**
 * Convert hex color to HSL
 */
export function hexToHSL(hex: string): HSL {
  // Remove # if present
  const cleanHex = hex.replace('#', '');
  
  // Parse RGB
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  
  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    
    switch (max) {
      case r:
        h = ((g - b) / delta + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / delta + 2) / 6;
        break;
      case b:
        h = ((r - g) / delta + 4) / 6;
        break;
    }
  }
  
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/**
 * Calculate shortest circular distance between two hues
 */
export function calculateHueDelta(h1: number, h2: number): number {
  const delta = Math.abs(h1 - h2);
  return Math.min(delta, 360 - delta);
}

/**
 * Check if a color is neutral (black, white, gray, beige)
 */
function isNeutral(hsl: HSL): boolean {
  return (hsl.l < 20 || hsl.l > 80) && hsl.s < 15;
}

/**
 * Calculate color harmony score for an array of hex colors
 * Returns a score between 0 and 1
 */
export function colorHarmonyScore(hexColors: string[]): number {
  if (hexColors.length === 0) return 0;
  if (hexColors.length === 1) return 0.70; // Monochromatic
  
  const hslColors = hexColors.map(hexToHSL);
  
  // Separate neutrals from vibrant colors
  const neutrals = hslColors.filter(isNeutral);
  const vibrant = hslColors.filter(c => !isNeutral(c));
  
  // Too many vibrant colors (> 3) reduces harmony
  if (vibrant.length > 3) return 0.2;
  
  // Only neutrals
  if (vibrant.length === 0) return 0.75;
  
  // One vibrant color + neutrals
  if (vibrant.length === 1) return 0.80;
  
  // Two vibrant colors - check relationship
  if (vibrant.length === 2) {
    const delta = calculateHueDelta(vibrant[0].h, vibrant[1].h);
    
    // Complementary (150-210°)
    if (delta >= 150 && delta <= 210) return 0.95;
    
    // Analogous (15-45°)
    if (delta >= 15 && delta <= 45) return 0.90;
    
    // Triadic (105-135°)
    if (delta >= 105 && delta <= 135) return 0.80;
    
    // Too similar (< 15°)
    if (delta < 15) return 0.40;
    
    // Clashing
    return 0.50;
  }
  
  // Three vibrant colors - check if triadic
  if (vibrant.length === 3) {
    const deltas = [
      calculateHueDelta(vibrant[0].h, vibrant[1].h),
      calculateHueDelta(vibrant[1].h, vibrant[2].h),
      calculateHueDelta(vibrant[2].h, vibrant[0].h),
    ];
    
    // All deltas should be ~120° for triadic
    const isTriadic = deltas.every(d => d >= 100 && d <= 140);
    return isTriadic ? 0.85 : 0.60;
  }
  
  return 0.60; // Fallback
}
