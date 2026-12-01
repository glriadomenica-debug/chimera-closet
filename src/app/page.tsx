
'use client';

import { useEffect, useMemo, useState } from 'react';
import type { ClothingItem, Mood, WeatherData, OutfitScores } from '@/lib/types';

const MOODS: { value: Mood; description: string; symbol: string }[] = [
  {
    value: 'Melancholic Gothic',
    description: 'Dark, dramatic and mysterious',
    symbol: '☾',
  },
  {
    value: 'Energetic Street',
    description: 'Bold, expressive and urban',
    symbol: '⚡',
  },
  {
    value: 'Minimalist Calm',
    description: 'Clean lines and quiet neutrals',
    symbol: '◇',
  },
  {
    value: 'Dark Romantic',
    description: 'Vintage elegance with a dark edge',
    symbol: '✦',
  },
];

const CATEGORIES = [
  'TOP',
  'BOTTOM',
  'OUTERWEAR',
  'FOOTWEAR',
  'ACCESSORY',
] as const;

type OutfitResponse = {
  weather: WeatherData;
  outfit: Partial<Record<(typeof CATEGORIES)[number], ClothingItem>>;
  scores: OutfitScores;
  rationale: string;
};

function formatCategory(category: string) {
  return category.charAt(0) + category.slice(1).toLowerCase();
}

function scorePercent(score: number | undefined) {
  return `${Math.round(Math.max(0, Math.min(1, score ?? 0)) * 100)}%`;
}

function weatherLabel(condition: string) {
  switch (condition) {
    case 'rain':
      return 'Rainy';
    case 'snow':
      return 'Snowy';
    default:
      return 'Clear';
  }
}

function weatherSymbol(condition: string) {
  switch (condition) {
    case 'rain':
      return '☂';
    case 'snow':
      return '❄';
    default:
      return '☀';
  }
}

export default function Home() {
  const [city, setCity] = useState('Dili');
  const [mood, setMood] = useState<Mood>('Melancholic Gothic');
  const [catalog, setCatalog] = useState<ClothingItem[]>([]);
  const [lockedItemIds, setLockedItemIds] = useState<string[]>([]);
  const [result, setResult] = useState<OutfitResponse | null>(null);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [catalogError, setCatalogError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadCatalog() {
      try {
        setLoadingCatalog(true);

        const response = await fetch('/api/catalog');
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Could not load the clothing catalog.');
        }

        if (active) {
          setCatalog(data.items ?? []);
        }
      } catch (err) {
        if (active) {
          setCatalogError(
            err instanceof Error ? err.message : 'Could not load the catalog.',
          );
        }
      } finally {
        if (active) setLoadingCatalog(false);
      }
    }

    loadCatalog();

    return () => {
      active = false;
    };
  }, []);

  const groupedCatalog = useMemo(
    () =>
      CATEGORIES.map((category) => ({
        category,
        items: catalog.filter((item) => item.category === category),
      })),
    [catalog],
  );

  function toggleLock(itemId: string) {
    setLockedItemIds((current) =>
      current.includes(itemId)
        ? current.filter((id) => id !== itemId)
        : [...current, itemId],
    );
  }

  async function handleGenerate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!city.trim()) {
      setError('Please enter a city.');
      return;
    }

    setGenerating(true);
    setError('');

    try {
      const response = await fetch('/api/outfit/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city: city.trim(),
          mood,
          lockedItemIds,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Outfit generation failed. Please try again.',
        );
      }

      setResult(data as OutfitResponse);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while generating your outfit.',
      );
    } finally {
      setGenerating(false);
    }
  }

  const outfitItems = result
    ? CATEGORIES.map((category) => result.outfit[category]).filter(
        (item): item is ClothingItem => Boolean(item),
      )
    : [];

  return (
    <main className="min-h-screen bg-[#111014] text-[#f5f0e8]">
      <nav className="border-b border-white/10 px-5 py-5 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <a href="#" className="text-xl font-bold tracking-[0.18em]">
            CHIMERA<span className="text-[#c64b55]">CLOSET</span>
          </a>
          <span className="hidden text-xs uppercase tracking-[0.2em] text-zinc-400 sm:block">
            Fashion meets the elements
          </span>
          {/* <span className="rounded-full border border-[#c64b55]/40 px-3 py-1 text-xs text-[#e68b91]">
            EXPERIMENT No. 001
          </span> */}
        </div>
      </nav>

      <section className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="mb-5 text-xs uppercase tracking-[0.35em] text-[#df777e]">
              The science of getting dressed
            </p>

            <h1 className="max-w-3xl font-serif text-5xl leading-[1.08] sm:text-6xl lg:text-7xl">
              Create something
              <span className="block italic text-[#d66b74]">
                beautifully unusual.
              </span>
            </h1>

            <p className="mt-6 max-w-xl leading-7 text-zinc-400">
              A little science. A little darkness. An outfit assembled from
              weather conditions, color harmony and your own aesthetic.
            </p>

            <div className="mt-8 flex flex-wrap gap-3 text-xs text-zinc-400">
              <span className="rounded-full border border-white/10 px-4 py-2">
                ✳ Weather-aware
              </span>
              <span className="rounded-full border border-white/10 px-4 py-2">
                ◈ Color theory
              </span>
              <span className="rounded-full border border-white/10 px-4 py-2">
                ☾ Four aesthetics
              </span>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#1b191f] p-7 sm:p-9">
            <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#8f2637]/20 blur-3xl" />

            <div className="relative">
              <p className="text-xs uppercase tracking-[0.25em] text-[#df777e]">
                Your laboratory
              </p>
              <h2 className="mt-3 font-serif text-3xl">Design your experiment</h2>
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Tell us where you are and how you want to feel.
              </p>

              <form onSubmit={handleGenerate} className="mt-7 space-y-6">
                <div>
                  <label
                    htmlFor="city"
                    className="mb-2 block text-sm text-zinc-300"
                  >
                    Your city
                  </label>
                  <input
                    id="city"
                    value={city}
                    onChange={(event) => setCity(event.target.value)}
                    placeholder="e.g. Dili, Jakarta, London"
                    className="w-full rounded-lg border border-white/10 bg-[#111014] px-4 py-3 outline-none transition placeholder:text-zinc-600 focus:border-[#c64b55]"
                    required
                  />
                  <p className="mt-2 text-xs text-zinc-500">
                    We use current weather conditions to help select your outfit.
                  </p>
                </div>

                <fieldset>
                  <legend className="mb-3 text-sm text-zinc-300">
                    Choose your mood
                  </legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {MOODS.map((option) => {
                      const selected = mood === option.value;

                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setMood(option.value)}
                          aria-pressed={selected}
                          className={`rounded-lg border p-4 text-left transition ${
                            selected
                              ? 'border-[#c64b55] bg-[#8f2637]/15'
                              : 'border-white/10 bg-[#111014] hover:border-white/30'
                          }`}
                        >
                          <span className="text-xl text-[#df777e]">
                            {option.symbol}
                          </span>
                          <span className="mt-2 block text-sm font-medium">
                            {option.value}
                          </span>
                          <span className="mt-1 block text-xs leading-5 text-zinc-500">
                            {option.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {lockedItemIds.length > 0 && (
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-[#c64b55]/30 bg-[#8f2637]/10 p-3 text-sm">
                    <span>
                      {lockedItemIds.length} clothing item
                      {lockedItemIds.length === 1 ? '' : 's'} locked into your outfit
                    </span>
                    <button
                      type="button"
                      onClick={() => setLockedItemIds([])}
                      className="text-[#e68b91] underline underline-offset-4"
                    >
                      Clear
                    </button>
                  </div>
                )}

                {error && (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-500/30 bg-red-950/30 p-3 text-sm text-red-300"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={generating}
                  className="w-full rounded-lg bg-[#b63e4a] px-5 py-4 font-semibold tracking-wide text-white transition hover:bg-[#cc5360] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {generating
                    ? 'Assembling your outfit...'
                    : '✦  Generate my outfit'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {result && (
        <section
          id="results"
          className="border-y border-white/10 bg-[#19171c] px-5 py-14 sm:px-8"
        >
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-[#df777e]">
                  Experiment results
                </p>
                <h2 className="mt-3 font-serif text-4xl">Your assembled look</h2>
                <p className="mt-2 text-sm text-zinc-400">
                  {mood} · {result.weather.city}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#111014] px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">
                    {weatherSymbol(result.weather.condition)}
                  </span>
                  <div>
                    <p className="text-2xl font-semibold">
                      {result.weather.tempC}°C
                    </p>
                    <p className="text-xs text-zinc-400">
                      {weatherLabel(result.weather.condition)}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex gap-4 text-xs text-zinc-500">
                  <span>Humidity {result.weather.humidity}%</span>
                  <span>Wind {result.weather.windKmh} km/h</span>
                </div>
              </div>
            </div>

            {outfitItems.length === 0 ? (
              <p className="mt-8 rounded-xl border border-white/10 p-6 text-zinc-400">
                No suitable outfit could be assembled. Try another mood or
                unlock some clothing items.
              </p>
            ) : (
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                {outfitItems.map((item) => {
                  const locked = lockedItemIds.includes(item.id);

                  return (
                    <article
                      key={item.id}
                      className="overflow-hidden rounded-xl border border-white/10 bg-[#111014]"
                    >
                      <div className="relative flex h-48 items-center justify-center bg-[#252129]">
                        {item.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-full w-full object-cover"
                            onError={(event) => {
                              event.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <span className="font-serif text-5xl text-[#df777e]">
                            {item.name.charAt(0)}
                          </span>
                        )}
                        <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 text-xs uppercase tracking-wider">
                          {formatCategory(item.category)}
                        </span>
                      </div>

                      <div className="p-4">
                        <h3 className="font-serif text-xl">{item.name}</h3>
                        <p className="mt-1 text-sm text-zinc-500">
                          {item.brand} · {item.fabric}
                        </p>

                        <div className="mt-4 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-5 w-5 rounded-full border border-white/20"
                              style={{ backgroundColor: item.colorHex }}
                              title={item.colorHex}
                            />
                            <span className="text-xs text-zinc-400">
                              Warmth {item.warmthLevel}/5
                            </span>
                          </div>
                          {/* <span className="text-sm">
                            ${item.price.toFixed(2)}
                          </span> */}
                        </div>

                        {item.waterResistant && (
                          <p className="mt-3 text-xs text-sky-300">
                            ☂ Water resistant
                          </p>
                        )}

                        <button
                          type="button"
                          onClick={() => toggleLock(item.id)}
                          aria-pressed={locked}
                          className={`mt-4 w-full rounded-lg border px-3 py-2 text-sm transition ${
                            locked
                              ? 'border-[#c64b55] bg-[#8f2637]/20 text-[#f1a0a6]'
                              : 'border-white/10 text-zinc-400 hover:border-white/30 hover:text-white'
                          }`}
                        >
                          {locked ? '🔒 Locked in' : '◇ Lock this item'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <div className="mt-10 grid gap-5 lg:grid-cols-[1fr_1.2fr]">
              <div className="rounded-xl border border-white/10 bg-[#111014] p-6">
                <p className="text-xs uppercase tracking-[0.25em] text-[#df777e]">
                  Compatibility report
                </p>
                <h3 className="mt-2 font-serif text-2xl">The science behind it</h3>

                {[
                  ['Color harmony', result.scores.colorHarmony],
                  ['Weather & warmth', result.scores.warmthMatch],
                  ['Mood alignment', result.scores.moodAlignment],
                ].map(([label, score]) => {
                  const value = Number(score);

                  return (
                    <div key={String(label)} className="mt-5">
                      <div className="mb-2 flex justify-between gap-3 text-sm">
                        <span className="text-zinc-300">{label}</span>
                        <span className="text-[#e68b91]">
                          {scorePercent(value)}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#b63e4a] transition-all"
                          style={{
                            width: `${Math.max(0, Math.min(1, value)) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-xl border border-white/10 bg-[#111014] p-6">
                <p className="text-xs uppercase tracking-[0.25em] text-[#df777e]">
                  The creator&apos;s notes
                </p>
                <h3 className="mt-2 font-serif text-2xl">Why this works</h3>
                <p className="mt-4 leading-7 text-zinc-400">
                  {result.rationale}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setResult(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="mt-6 rounded-lg border border-[#c64b55]/50 px-5 py-3 text-sm text-[#e68b91] transition hover:bg-[#8f2637]/15"
                >
                  Create another experiment ↗
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#df777e]">
              The collection
            </p>
            <h2 className="mt-3 font-serif text-3xl sm:text-4xl">
              Browse the wardrobe
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Lock a favorite item before generating your next look.
            </p>
          </div>
          <span className="text-sm text-zinc-500">
            {loadingCatalog ? 'Loading pieces…' : `${catalog.length} pieces`}
          </span>
        </div>

        {catalogError && (
          <p role="alert" className="mt-6 text-sm text-red-300">
            {catalogError}
          </p>
        )}

        {loadingCatalog ? (
          <div className="mt-8 animate-pulse rounded-xl border border-white/10 p-8 text-zinc-500">
            Loading the wardrobe...
          </div>
        ) : (
          <div className="mt-8 space-y-10">
            {groupedCatalog.map(({ category, items }) => (
              <div key={category}>
                <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="font-serif text-2xl">
                    {formatCategory(category)}
                  </h3>
                  <span className="text-xs text-zinc-500">
                    {items.length} items
                  </span>
                </div>

                {items.length === 0 ? (
                  <p className="text-sm text-zinc-500">
                    No items in this category yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {items.map((item) => {
                      const locked = lockedItemIds.includes(item.id);

                      return (
                        <article
                          key={item.id}
                          className={`rounded-xl border p-3 transition ${
                            locked
                              ? 'border-[#c64b55] bg-[#8f2637]/10'
                              : 'border-white/10 bg-[#19171c]'
                          }`}
                        >
                          <div className="mb-3 flex items-center gap-2">
                            <span
                              className="h-5 w-5 shrink-0 rounded-full border border-white/20"
                              style={{ backgroundColor: item.colorHex }}
                            />
                            {/* <span className="truncate text-xs text-zinc-500">
                              {item.colorHex}
                            </span> */}
                          </div>
                          <h4 className="font-medium">{item.name}</h4>
                          <p className="mt-1 text-xs text-zinc-500">
                            {item.brand}
                          </p>
                          {/* <p className="mt-2 text-sm">
                            ${item.price.toFixed(2)}
                          </p> */}
                          <button
                            type="button"
                            onClick={() => toggleLock(item.id)}
                            aria-pressed={locked}
                            className="mt-3 w-full rounded-md border border-white/10 px-2 py-2 text-xs hover:border-[#c64b55]"
                          >
                            {locked ? '🔒 Locked' : '＋ Lock item'}
                          </button>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-white/10 px-5 py-8 text-center text-xs text-zinc-500">
        CHIMERACLOSET · An experiment in weather, color and personal style.
      </footer>
    </main>
  );
}
