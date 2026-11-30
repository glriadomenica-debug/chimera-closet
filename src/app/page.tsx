export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-serif mb-4 text-crimson">
            ChimeraCloset
          </h1>
          <p className="text-gray-400 text-lg">
            Frankenstein-inspired AI outfit generator powered by weather science & color theory
          </p>
        </header>
        
        <div className="bg-charcoal rounded-lg p-8 text-center">
          <h2 className="text-2xl font-serif mb-4">Setup Required</h2>
          <p className="text-gray-400 mb-6">
            To run ChimeraCloset, please complete the following steps:
          </p>
          <ol className="text-left max-w-2xl mx-auto space-y-4 text-gray-300">
            <li className="flex gap-3">
              <span className="text-crimson font-bold">1.</span>
              <span>Install dependencies: <code className="bg-obsidian px-2 py-1 rounded">npm install</code></span>
            </li>
            <li className="flex gap-3">
              <span className="text-crimson font-bold">2.</span>
              <span>Set up PostgreSQL and create <code className="bg-obsidian px-2 py-1 rounded">.env</code> file with <code>DATABASE_URL</code></span>
            </li>
            <li className="flex gap-3">
              <span className="text-crimson font-bold">3.</span>
              <span>Run migrations: <code className="bg-obsidian px-2 py-1 rounded">npm run db:push</code></span>
            </li>
            <li className="flex gap-3">
              <span className="text-crimson font-bold">4.</span>
              <span>Seed the database: <code className="bg-obsidian px-2 py-1 rounded">npm run db:seed</code></span>
            </li>
            <li className="flex gap-3">
              <span className="text-crimson font-bold">5.</span>
              <span>Start dev server: <code className="bg-obsidian px-2 py-1 rounded">npm run dev</code></span>
            </li>
          </ol>
          <p className="text-gray-500 mt-8 text-sm">
            See README.md for complete setup instructions
          </p>
        </div>
      </div>
    </main>
  );
}
