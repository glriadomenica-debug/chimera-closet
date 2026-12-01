# ChimeraCloset Tech Stack

## Core Framework
- **Next.js 14+ App Router**: All routes use the `app/` directory structure
- **TypeScript**: Strict mode enabled, no implicit `any`
- **Tailwind CSS**: Utility-first styling with custom design tokens

## Data Layer
- **PostgreSQL**: Primary database
- **Prisma ORM**: Type-safe database client with migrations
- **Zod**: Runtime schema validation for API inputs and Server Actions

## Architecture Patterns
- **Route Handlers**: API endpoints in `app/api/` using Next.js Route Handlers
- **Server Actions**: Form submissions and mutations use Server Actions with `"use server"`
- **Modular Libraries**: Business logic lives in `src/lib/` with clear separation:
  - `src/lib/weather.ts`: Weather API integration
  - `src/lib/chimera-engine.ts`: Outfit generation algorithm
  - `src/lib/color-harmony.ts`: HSL color theory calculations
  - `src/lib/validations.ts`: Zod schemas

## Code Quality
- **ESLint**: Next.js recommended config
- **Property-Based Testing**: `fast-check` for algorithmic invariants
- **Unit Testing**: Vitest or Jest for deterministic logic

## Environment
- **Node.js**: 18.17 or later
- **Package Manager**: npm, pnpm, or yarn
- **Database**: PostgreSQL 14+

## Prohibited
- Pages Router (`pages/` directory)
- JavaScript without TypeScript
- Inline styles (use Tailwind classes)
- Direct database queries (use Prisma client)
