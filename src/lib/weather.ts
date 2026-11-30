import type { WeatherData, WeatherCondition } from './types';

interface GeocodingResult {
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
}

interface WeatherResponse {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    weather_code: number;
    wind_speed_10m: number;
  };
}

// Simple in-memory cache (30 minute TTL)
const cache = new Map<string, { data: WeatherData; expiresAt: number }>();
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

function mapWeatherCode(code: number): WeatherCondition {
  if (code === 0 || (code >= 1 && code <= 3)) return 'clear';
  if (code >= 51 && code <= 67) return 'rain';
  if (code >= 71 && code <= 77) return 'snow';
  return 'clear'; // Default fallback
}

const FALLBACK_WEATHER: WeatherData = {
  city: 'Unknown Location',
  tempC: 20,
  condition: 'clear',
  humidity: 60,
  windKmh: 10,
};

export async function fetchWeather(cityName: string): Promise<WeatherData> {
  // Check cache
  const cached = cache.get(cityName.toLowerCase());
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }
  
  try {
    // Step 1: Geocoding
    const geocodeUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;
    const geocodeRes = await fetch(geocodeUrl);
    
    if (!geocodeRes.ok) {
      console.error('Geocoding API error:', geocodeRes.status);
      return FALLBACK_WEATHER;
    }
    
    const geocodeData = await geocodeRes.json();
    
    if (!geocodeData.results || geocodeData.results.length === 0) {
      console.error('City not found:', cityName);
      return { ...FALLBACK_WEATHER, city: cityName };
    }
    
    const location: GeocodingResult = geocodeData.results[0];
    
    // Step 2: Weather forecast
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`;
    const weatherRes = await fetch(weatherUrl);
    
    if (!weatherRes.ok) {
      console.error('Weather API error:', weatherRes.status);
      return FALLBACK_WEATHER;
    }
    
    const weatherData: WeatherResponse = await weatherRes.json();
    
    const result: WeatherData = {
      city: location.country ? `${location.name}, ${location.country}` : location.name,
      tempC: Math.round(weatherData.current.temperature_2m),
      condition: mapWeatherCode(weatherData.current.weather_code),
      humidity: Math.round(weatherData.current.relative_humidity_2m),
      windKmh: Math.round(weatherData.current.wind_speed_10m),
    };
    
    // Update cache
    cache.set(cityName.toLowerCase(), {
      data: result,
      expiresAt: Date.now() + CACHE_TTL,
    });
    
    return result;
  } catch (error) {
    console.error('Weather fetch error:', error);
    return FALLBACK_WEATHER;
  }
}
