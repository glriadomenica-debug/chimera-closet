**ChimeraCloset 🧵⚡**

*A Frankenstein-inspired, weather-aware outfit recommendation system for the Kiroween 2026 Hackathon.*

Combining real-time weather data, color theory, warmth calculations, and mood-based styling rules to create outfit recommendations.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6.2-indigo)](https://www.prisma.io/)

---

## 📖 Table of Contents

1. [Overview](#-overview)
2. [Key Features](#-key-features)
3. [Live Demo](#-live-demo)
4. [Technology Stack](#-technology-stack)
5. [Architecture](#-architecture)
6. [How Kiro Was Used](#-how-kiro-was-used)
7. [Fashion Science](#-fashion-science)
8. [Getting Started](#-getting-started)
9. [API Documentation](#-api-documentation)
10. [Testing](#-testing)
11. [Project Structure](#-project-structure)
12. [Contributing](#-contributing)
13. [License](#-license)
14. [Acknowledgments](#-acknowledgments)

---

## 📖 Overview

ChimeraCloset is a **weather-aware, mood-driven outfit generator** that stitches together clothing items from a PostgreSQL catalog to create outfits tailored to environmental conditions and personal style.

Inspired by Frankenstein's monster, the application combines individual clothing pieces into a cohesive outfit using a combination of fashion rules, deterministic scoring algorithms, and real-time weather data.

### How It Works

ChimeraCloset considers three main factors:

1. **Live weather data** — temperature, precipitation, humidity, and wind.
2. **User mood** — Melancholic Gothic, Energetic Street, Minimalist Calm, or Dark Romantic.
3. **Fashion science** — HSL color harmony, clothing warmth levels, and fabric properties.

The goal is to transform outfit selection from a purely subjective process into a structured, explainable recommendation system.

### Key Features

- 🌦️ **Real-Time Weather Integration:** Uses the Open-Meteo API without requiring an API key.
- 🎨 **Color Harmony Scoring:** Evaluates color relationships using HSL color theory.
- 🔥 **Weather-Aware Layering:** Uses a CLO-inspired warmth index to guide clothing selection.
- 🖤 **Mood-Based Styling:** Supports four distinct mood palettes.
- 🔒 **Item Locking:** Keeps selected clothing items fixed while generating alternative combinations.
- 🔄 **Outfit Re-rolling:** Explores alternative combinations while respecting locked items.
- 📊 **Property-Based Testing:** Uses `fast-check` to test outfit-generation invariants with randomized inputs.
- 📋 **Kiro Spec-Driven Development:** Uses steering documents, specifications, and agent hooks to guide implementation.

### Clothing Catalog

The application includes 45 sample clothing items across five categories.

| Category | Sample Items |
|---|---:|
| Tops | 9 |
| Bottoms | 9 |
| Outerwear | 9 |
| Footwear | 9 |
| Accessories | 9 |
| **Total** | **45** |

---

## 🚀 Live Demo

**Application:** https://chimera-closet.vercel.app/

The application is deployed on Vercel and uses a PostgreSQL database hosted on Aiven.

> **Note:** The deployed application should be tested before judging or demonstration to ensure the catalog and outfit-generation features are working correctly.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Framework | Next.js 15 App Router | Web application and API route handlers |
| Language | TypeScript 5.7 | Type-safe application development |
| Styling | Tailwind CSS 3.4 | Responsive interface and styling |
| Database | PostgreSQL 14+ | Clothing catalog storage |
| ORM | Prisma 6.2 | Database schema, queries, and client generation |
| Validation | Zod 3.24 | Request and data validation |
| Testing | Vitest 3.0 | Automated test execution |
| Property-Based Testing | fast-check 3.24 | Randomized testing of algorithmic invariants |
| Weather API | Open-Meteo | Weather data without an API key |
| AI-Assisted Development | Kiro | Spec-driven planning, implementation guidance, and development workflows |
| Deployment | Vercel | Hosting for the Next.js application |
| Database Hosting | Aiven | Managed PostgreSQL service |

---

## 🏗️ Architecture

ChimeraCloset separates the user interface, application logic, database access, and external weather service.

```mermaid
graph TD
    A[Next.js Frontend] --> B[Route Handlers /api/*]
    A --> C[Server Actions]
    B --> D[Chimera Engine]
    C --> D
    D --> E[Prisma ORM]
    E --> F[PostgreSQL]
    D --> G[Weather Service]
    G --> H[Open-Meteo API]
    D --> I[Color Harmony Module]

    style A fill:#dc2626,stroke:#fff,color:#fff
    style D fill:#0a0a0a,stroke:#dc2626,stroke-width:3px,color:#fff
    style F fill:#336791,color:#fff
    style H fill:#34D399,color:#000
```

### Core Components

- **Next.js frontend:** Provides the user interface for selecting moods and generating outfits.
- **API route handlers:** Handle catalog retrieval and outfit-generation requests.
- **Chimera Engine:** Combines clothing properties, weather conditions, and mood preferences.
- **Prisma ORM:** Provides type-safe access to the PostgreSQL database.
- **Weather service:** Retrieves current weather information through Open-Meteo.
- **Color harmony module:** Calculates deterministic color compatibility scores.

---

## ⚡ How Kiro Was Used

ChimeraCloset followed **Kiro's Spec-Driven Development (SDD)** workflow, using steering documents, specifications, and an agent hook to guide development.

### 1. Steering Documents

Location: `.kiro/steering/`

Steering documents define project-wide constraints and design principles before implementation.

#### `tech-stack.md`

- Enforces Next.js App Router, TypeScript strict mode, Prisma ORM, and Zod validation.
- Prohibits the Pages Router, inline styles, and direct SQL queries.
- Helps maintain architectural consistency across the codebase.

#### `fashion-rules.md`

- Defines color theory rules, including dominant-color limits and HSL distance calculations.
- Specifies warmth thresholds and weather-aware clothing rules.
- Maps mood preferences to deterministic tags and color palettes.
- Makes fashion recommendations more consistent and testable.

#### `ui-editorial.md`

- Defines an editorial visual language using obsidian backgrounds and crimson accents.
- Specifies interactions such as item locking, re-rolling, and color-swatch tooltips.
- Establishes accessibility requirements, including contrast, keyboard navigation, and ARIA labels.

**Purpose:** Steering documents help maintain consistent technical decisions, fashion rules, and interface behavior throughout development.

### 2. Specification-Driven Development

Location: `.kiro/specs/outfit-chimera-engine/`

The specification folder defines what the application should do before implementation details are finalized.

#### `requirements.md`

- Defines six user stories using EARS-style requirements.
- Covers weather lookup, mood selection, outfit generation, item locking, recommendation explanations, and catalog management.
- Establishes acceptance criteria for expected behavior.
- Includes performance, reliability, and validation requirements.

#### `design.md`

Defines the architecture, database model, scoring algorithms, API contracts, and testing invariants.

Examples include:

- HSL color harmony scoring.
- Warmth mismatch penalties.
- Mood alignment scoring.
- API request and response structures.
- Weather-dependent clothing requirements.

#### `tasks.md`

- Organizes implementation into 17 phases.
- Includes more than 60 granular development tasks.
- Defines dependencies between implementation steps.
- Includes verification tasks for testing and offline fallback behavior.

**Purpose:** The specification workflow provides an organized implementation plan and connects requirements to design decisions and development tasks.

### 3. Kiro Agent Hook

Location: `.kiro/hooks/validate-catalog.json`

The `validate-catalog.json` hook is designed to validate the clothing seed data when `prisma/seed.ts` is saved.

Its validation rules include:

1. All `colorHex` values match the six-digit hexadecimal color format: `/^#[0-9A-Fa-f]{6}$/`.
2. Every clothing category contains at least five items.
3. All `warmthLevel` values are integers between 1 and 5.
4. Every `moodTags` array contains at least one tag.

The intended action is to report validation violations during development, before invalid clothing data reaches the database.

**Purpose:** Automated validation helps catch inconsistent catalog data early and supports reliable outfit generation.

### 4. Property-Based Testing

Kiro's design specifications define eight invariants that are tested using `fast-check`.

| Invariant | Test Runs |
|---|---:|
| Required TOP, BOTTOM, and FOOTWEAR categories are present | 1,000 |
| OUTERWEAR is required below 18°C or when raining | 1,000 |
| No `warmthLevel >= 4` items above 28°C | 1,000 |
| Locked items remain unchanged | 500 |
| Water-resistant footwear is selected in rain or snow | 500 |
| Valid recommendation rationale is generated | 500 |
| Scores remain within the 0–1 range | 1,000 |
| Color harmony calculations are deterministic | 500 |
| **Total planned test runs** | **6,000** |

The project notes describe more than 5,500 randomized test cases. Actual totals depend on the configured runs in the test suite.

**Purpose:** Property-based testing explores combinations of temperatures, weather conditions, moods, and locked items that may be difficult to cover through manual testing alone.

---

## 🧵 Fashion Science

ChimeraCloset combines color theory, clothing warmth, and mood preferences into a structured outfit-generation process.

### 1. Color Harmony Scoring

The color harmony module uses HSL color space to evaluate relationships between clothing colors.

The algorithm:

1. Converts hexadecimal colors to HSL.
2. Identifies neutral colors using lightness and saturation.
3. Calculates hue differences between non-neutral colors.
4. Assigns scores based on the relationship between colors.

| Color Relationship | Hue Difference | Example Score |
|---|---:|---:|
| Complementary | 150°–210° | 0.95 |
| Analogous | 15°–45° | 0.90 |
| Triadic | 105°–135° | 0.80–0.85 |
| Clashing | Other relationships | 0.40–0.60 |

The implementation uses deterministic scoring rules so the same color inputs produce consistent results.

### 2. CLO-Inspired Warmth Index

CLO is a measure of clothing insulation. ChimeraCloset uses a simplified warmth index to guide outfit layering based on temperature.

| Temperature | Target Warmth | Clothing Guidance |
|---|---:|---|
| Below 10°C | 5 — Heavy | Outerwear and high-warmth items |
| 10–18°C | 4 — Moderate | Outerwear recommended |
| 18–24°C | 3 — Light | Breathable layers |
| 24–28°C | 2 — Minimal | Lightweight tops |
| Above 28°C | 1 — Ultra-light | Avoid items with warmth level 4 or higher |

The warmth-match score is calculated using:

```typescript
warmthMatch = Math.max(
  0,
  1 - Math.abs(targetWarmth - outfitWarmth) * 0.15
);
```

This produces a score between 0 and 1, with higher scores representing a closer match to the target warmth.

### 3. Mood-Based Styling

Each supported mood maps to specific tags and color preferences.

| Mood | Tags | Color Preferences |
|---|---|---|
| **Melancholic Gothic** | gothic, dark, moody, oversized | Black, burgundy, charcoal, midnight purple |
| **Energetic Street** | streetwear, bold, neon, sporty | Neon accents, primary colors, white |
| **Minimalist Calm** | minimalist, neutral, clean, tailored | Cream, oat, soft gray, pastels |
| **Dark Romantic** | romantic, luxe, structured, vintage | Deep wine, forest green, black, rose gold |

### 4. Combined Recommendation Scoring

The outfit-generation engine considers multiple dimensions of compatibility:

- **Color harmony:** How well the selected clothing colors work together.
- **Warmth match:** How closely the outfit matches the target warmth for the weather.
- **Mood alignment:** How closely clothing tags align with the selected mood.
- **Weather suitability:** Whether clothing properties are appropriate for temperature and precipitation.

The resulting recommendation includes an explanation of the selected outfit.

---

## 🚀 Getting Started

### Prerequisites

Install the following tools before running the project locally:

- [Node.js 18.17 or later](https://nodejs.org/)
- [PostgreSQL 14 or later](https://www.postgresql.org/download/)
- [Git](https://git-scm.com/)

### 1. Clone the Repository

Replace the repository URL with the actual GitHub repository URL.

```bash
git clone https://github.com/your-username/chimera-closet.git
cd chimera-closet
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure PostgreSQL

Create a PostgreSQL database for the project:

```bash
createdb chimera_closet
```

Alternatively, use an existing PostgreSQL service such as Aiven.

### 4. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Configure `DATABASE_URL` in `.env` to point to your PostgreSQL database.

For a local database:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/chimera_closet?schema=public"
```

For a hosted database, use the connection URL supplied by your database provider. Keep credentials private and do not commit `.env` to version control.

### 5. Synchronize the Database Schema

```bash
npm run db:push
```

This synchronizes the database schema with `prisma/schema.prisma`.

### 6. Seed the Clothing Catalog

```bash
npm run db:seed
```

This inserts 45 sample clothing items, with nine items in each of the five categories.

**Warning:** The current seed script deletes existing `ClothingItem` records before inserting the sample data. Run it only against the intended development database.

### 7. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔌 API Documentation

### `GET /api/catalog`

Retrieves the clothing catalog.

**Example response:**

```json
{
  "items": [
    {
      "id": "clx123abc",
      "name": "Burgundy Turtleneck",
      "category": "TOP",
      "colorHex": "#7C2E3D",
      "warmthLevel": 3,
      "waterResistant": false,
      "fabric": "wool",
      "moodTags": ["gothic", "minimalist"],
      "imageUrl": "data:image/svg+xml,...",
      "price": 89.99,
      "brand": "Chimera Co."
    }
  ]
}
```

The example illustrates the response structure; the actual catalog contains the seeded clothing records.

### `POST /api/outfit/generate`

Generates a weather-aware outfit based on the requested city, mood, and locked clothing items.

**Example request:**

```json
{
  "city": "Tokyo",
  "mood": "Melancholic Gothic",
  "lockedItemIds": ["clx123abc"]
}
```

**Example response:**

```json
{
  "weather": {
    "city": "Tokyo, Japan",
    "tempC": 22,
    "condition": "clear",
    "humidity": 65,
    "windKmh": 12
  },
  "outfit": {
    "TOP": {
      "id": "...",
      "name": "Burgundy Turtleneck",
      "colorHex": "#7C2E3D"
    },
    "BOTTOM": {
      "id": "...",
      "name": "Black Trousers"
    },
    "FOOTWEAR": {
      "id": "...",
      "name": "Leather Boots"
    },
    "OUTERWEAR": {
      "id": "...",
      "name": "Charcoal Trench"
    }
  },
  "scores": {
    "colorHarmony": 0.92,
    "warmthMatch": 0.88,
    "moodAlignment": 0.85
  },
  "rationale": "The charcoal trench coat creates a harmonious color palette..."
}
```

These are illustrative examples of the response structure, not guaranteed live API results. The returned outfit depends on the actual catalog, weather data, and algorithm output.

---

## 🧪 Testing

### Automated Tests

Run the test suite with:

```bash
npm test
```

The project uses Vitest and `fast-check` to test the outfit-generation engine and its invariants.

The documented test suite covers:

- Required clothing categories.
- Weather-dependent outerwear.
- Warmth restrictions in hot weather.
- Locked-item preservation.
- Water-resistant footwear selection.
- Recommendation rationale generation.
- Valid score ranges.
- Deterministic color harmony calculations.

The following is the sample output documented for the project:

```text
✓ src/lib/__tests__/chimera-engine.pbt.test.ts (8)
  ✓ Chimera Engine Property-Based Tests (8)
    ✓ always includes TOP, BOTTOM, and FOOTWEAR (1000 runs)
    ✓ includes OUTERWEAR when temp < 18°C or raining (1000 runs)
    ✓ forbids warmthLevel >= 4 when temp > 28°C (1000 runs)
    ✓ respects locked items (500 runs)
    ✓ requires water-resistant footwear in rain/snow (500 runs)
    ✓ generates valid rationale text (500 runs)
    ✓ returns valid score ranges (0-1) (1000 runs)

Test Files  1 passed (1)
Tests       8 passed (8)
Duration    9.42s
```

This is a documented example. Run the tests to verify the current codebase and obtain fresh results.

### Manual Testing Checklist

Use the following scenarios to verify the application's behavior:

- [ ] Generate an outfit for Tokyo in clear weather at 22°C.
- [ ] Generate an outfit for London in rain at 12°C and check for appropriate outerwear.
- [ ] Generate an outfit for Dubai in clear weather at 38°C and check that heavy items are excluded.
- [ ] Lock a TOP item and re-roll the outfit to verify that the locked item stays unchanged.
- [ ] Lock all five clothing categories and verify that re-rolling is disabled if this is the intended behavior.
- [ ] Add a clothing item through the catalog interface and check whether it becomes available for generation.
- [ ] Test the documented offline weather fallback.

---

## 📁 Project Structure

```text
chimera-closet/
├── .kiro/
│   ├── hooks/
│   │   └── validate-catalog.json
│   ├── specs/
│   │   └── outfit-chimera-engine/
│   │       ├── requirements.md
│   │       ├── design.md
│   │       └── tasks.md
│   └── steering/
│       ├── tech-stack.md
│       ├── fashion-rules.md
│       └── ui-editorial.md
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── actions/
│   │   │   └── catalog.ts
│   │   ├── api/
│   │   │   ├── catalog/
│   │   │   │   └── route.ts
│   │   │   └── outfit/
│   │   │       └── generate/
│   │   │           └── route.ts
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   └── lib/
│       ├── chimera-engine.ts
│       ├── color-harmony.ts
│       ├── weather.ts
│       ├── validations.ts
│       ├── prisma.ts
│       ├── types.ts
│       └── __tests__/
│           └── chimera-engine.pbt.test.ts
├── .env.example
├── .gitignore
├── LICENSE
├── README.md
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── vitest.config.ts
└── next.config.ts
```

### Important Directories

- `.kiro/steering/` — project-wide development constraints and design principles.
- `.kiro/specs/` — requirements, design decisions, and implementation tasks.
- `.kiro/hooks/` — automated development validation.
- `prisma/` — database schema and sample data.
- `src/app/api/` — application API endpoints.
- `src/lib/` — outfit-generation logic, weather integration, validation, and shared utilities.
- `src/lib/__tests__/` — automated property-based tests.

---

## 🤝 Contributing

ChimeraCloset is a hackathon project. Developers interested in extending it can use the following workflow.

### 1. Fork the Repository

Create your own fork of the project.

### 2. Create a Feature Branch

```bash
git checkout -b feature/interactive-outfit-grid
```

### 3. Follow the Kiro SDD Workflow

- Update steering documents when introducing new project-wide constraints.
- Write or update specifications in `.kiro/specs/` before implementation.
- Add property-based tests for new algorithmic behavior where appropriate.

### 4. Run the Tests

```bash
npm test
```

### 5. Verify the Build

```bash
npm run build
```

### 6. Submit a Pull Request

Describe your changes and include relevant test results.

---

## 📄 License

ChimeraCloset is released under the **MIT License**. See [LICENSE](./LICENSE) for the full license text.

---

## 🙌 Acknowledgments

- **Kiroween 2026 Hackathon** — for inspiring the project.
- **Kiro** — for AI-assisted development and the Spec-Driven Development workflow.
- **Open-Meteo API** — for free weather data without an API key.
- **fast-check** — for property-based testing.
- **Prisma** — for database access and ORM tooling.
- **Next.js** — for the App Router framework.

---

## 📸 Screenshots

1. The ChimeraCloset home page.
2. The mood-selection interface.
<img width="1920" height="1080" alt="Screenshot (198)" src="https://github.com/user-attachments/assets/7ce3e55a-50d2-4614-9f2a-5ed17afc40af" />

3. A generated outfit with weather information.
   <img width="1920" height="1080" alt="Screenshot (199)" src="https://github.com/user-attachments/assets/6e276c66-e31e-4596-b5d0-9f40f3d52145" />
   <img width="1920" height="1080" alt="Screenshot (200)" src="https://github.com/user-attachments/assets/9fb36579-b1fb-49c0-a9d6-294c50bb0206" />


5. The clothing catalog.
   <img width="1920" height="1080" alt="Screenshot (201)" src="https://github.com/user-attachments/assets/939373af-4e20-408b-899f-d3f24d0bf4e2" />
   <img width="1920" height="1080" alt="Screenshot (202)" src="https://github.com/user-attachments/assets/50a0f990-35f6-4648-9f17-29ad9c00a2c1" />
   <img width="1920" height="1080" alt="Screenshot (203)" src="https://github.com/user-attachments/assets/ca9f1d1a-f3f1-40f6-8e29-d9ee36d0ba2d" />
   <img width="1920" height="1080" alt="Screenshot (204)" src="https://github.com/user-attachments/assets/c8328120-01ad-4e34-80fe-601960493371" />
   <img width="1920" height="1080" alt="Screenshot (205)" src="https://github.com/user-attachments/assets/94909adc-9b3d-4c4a-bed5-0a3434c4f1ed" />

---

**Built with Kiro's Spec-Driven Development workflow** ⚡

**Project:** ChimeraCloset  
**Hackathon:** Kiroween 2026  
**Category:** Frankenstein  
**Year:** 2026
