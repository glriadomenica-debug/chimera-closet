# ChimeraCloset Setup Verification

This guide helps you verify your ChimeraCloset installation step-by-step.

---

## ✅ Pre-Installation Checklist

Before running any commands, verify you have:

- [ ] **Node.js 18.17+**
  ```bash
  node --version
  # Should show: v18.17.0 or higher
  ```

- [ ] **npm 9+**
  ```bash
  npm --version
  # Should show: 9.x.x or higher
  ```

- [ ] **PostgreSQL 14+**
  ```bash
  psql --version
  # Should show: psql (PostgreSQL) 14.x or higher
  ```

- [ ] **Git**
  ```bash
  git --version
  # Should show: git version 2.x.x
  ```

---

## 📦 Step 1: Install Dependencies

```bash
npm install
```

**Expected Output**:
```
added 350 packages, and audited 351 packages in 45s
```

**Verification**:
```bash
npm list --depth=0
```

Should include:
- `next@^15.1.6`
- `react@^19.0.0`
- `@prisma/client@^6.2.1`
- `zod@^3.24.1`
- `fast-check@^3.24.4`

---

## 🗄️ Step 2: Database Setup

### 2.1 Create PostgreSQL Database

```bash
createdb chimera_closet
```

**Verification**:
```bash
psql -l | grep chimera_closet
# Should show: chimera_closet | your_username | UTF8
```

### 2.2 Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and set:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/chimera_closet?schema=public"
```

Replace `username` and `password` with your PostgreSQL credentials.

**Verification**:
```bash
cat .env | grep DATABASE_URL
# Should show: DATABASE_URL="postgresql://..."
```

### 2.3 Generate Prisma Client

```bash
npm run db:generate
```

**Expected Output**:
```
✔ Generated Prisma Client (6.2.1) to ./node_modules/@prisma/client
```

### 2.4 Push Database Schema

```bash
npm run db:push
```

**Expected Output**:
```
Your database is now in sync with your Prisma schema.
✔ Generated Prisma Client (6.2.1)
```

**Verification**:
```bash
psql chimera_closet -c "\dt"
# Should show: ClothingItem table
```

---

## 🌱 Step 3: Seed Database

```bash
npm run db:seed
```

**Expected Output**:
```
Starting seed...
Seeded 45 items
TOP: 9 items
BOTTOM: 9 items
OUTERWEAR: 9 items
FOOTWEAR: 9 items
ACCESSORY: 9 items
```

**Verification**:
```bash
psql chimera_closet -c "SELECT category, COUNT(*) FROM \"ClothingItem\" GROUP BY category ORDER BY category;"
```

Should show:
```
  category  | count 
------------+-------
 ACCESSORY  |     9
 BOTTOM     |     9
 FOOTWEAR   |     9
 OUTERWEAR  |     9
 TOP        |     9
```

---

## 🧪 Step 4: Run Tests

```bash
npm test
```

**Expected Output**:
```
✓ src/lib/__tests__/chimera-engine.pbt.test.ts (8) 9427ms
  ✓ Chimera Engine Property-Based Tests (8) 9426ms
    ✓ always includes TOP, BOTTOM, and FOOTWEAR
    ✓ includes OUTERWEAR when temp < 18°C or raining/snowing
    ✓ includes OUTERWEAR when raining regardless of temperature
    ✓ forbids warmthLevel >= 4 when temp > 28°C
    ✓ respects locked items
    ✓ requires water-resistant footwear in rain/snow
    ✓ generates valid rationale text
    ✓ returns valid score ranges (0-1)

Test Files  1 passed (1)
     Tests  8 passed (8)
  Duration  9.43s
```

**All 8 tests must pass ✅**

---

## 🚀 Step 5: Start Development Server

```bash
npm run dev
```

**Expected Output**:
```
  ▲ Next.js 15.1.6
  - Local:        http://localhost:3000

 ✓ Starting...
 ✓ Ready in 2.1s
```

**Verification**:
1. Open browser to `http://localhost:3000`
2. Should see ChimeraCloset setup instructions page

---

## 🔍 Step 6: Test API Endpoints

### 6.1 Test Catalog Endpoint

```bash
curl http://localhost:3000/api/catalog
```

**Expected**: JSON array with 45 clothing items

### 6.2 Test Outfit Generation

```bash
curl -X POST http://localhost:3000/api/outfit/generate \
  -H "Content-Type: application/json" \
  -d '{
    "city": "Tokyo",
    "mood": "Melancholic Gothic",
    "lockedItemIds": []
  }'
```

**Expected**: JSON with `weather`, `outfit`, `scores`, `rationale` fields

---

## 🐛 Troubleshooting

### Issue: `npm install` fails with timeout

**Solution**: Increase npm timeout
```bash
npm config set fetch-timeout 300000
npm install
```

### Issue: `createdb: command not found`

**Solution**: PostgreSQL not in PATH. Use GUI tool (pgAdmin) or:
```bash
# Windows
"C:\Program Files\PostgreSQL\14\bin\createdb.exe" chimera_closet

# macOS (Homebrew)
/opt/homebrew/bin/createdb chimera_closet
```

### Issue: `Prisma error: Can't reach database server`

**Solutions**:
1. Verify PostgreSQL is running:
   ```bash
   # macOS/Linux
   pg_isready
   
   # Windows
   Get-Service postgresql*
   ```

2. Check `.env` DATABASE_URL credentials

3. Test connection manually:
   ```bash
   psql -d chimera_closet -U your_username
   ```

### Issue: Tests fail with "Cannot find module '@prisma/client'"

**Solution**: Generate Prisma client
```bash
npm run db:generate
```

### Issue: Seed fails with "Unique constraint failed"

**Solution**: Clear database before re-seeding
```bash
psql chimera_closet -c "TRUNCATE TABLE \"ClothingItem\" RESTART IDENTITY CASCADE;"
npm run db:seed
```

---

## ✅ Full Verification Checklist

Run this after completing all steps:

```bash
# 1. Check Node/npm versions
node --version && npm --version

# 2. Verify dependencies installed
npm list next react @prisma/client zod fast-check --depth=0

# 3. Check database connection
psql chimera_closet -c "SELECT COUNT(*) FROM \"ClothingItem\";"
# Expected: count = 45

# 4. Run tests
npm test

# 5. Check dev server
npm run dev &
sleep 5
curl http://localhost:3000/api/catalog | jq '.items | length'
# Expected: 45

# 6. Kill dev server
pkill -f "next dev"
```

**If all checks pass**, your ChimeraCloset installation is complete! 🎉

---

## 📊 Expected File Structure

After setup, you should have:

```
chimera-closet/
├── node_modules/              # 350+ packages
├── .next/                     # Next.js build cache
├── .kiro/                     # Kiro steering/specs/hooks
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── actions/
│   │   ├── api/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   └── lib/
│       ├── __tests__/
│       ├── chimera-engine.ts
│       ├── color-harmony.ts
│       ├── weather.ts
│       ├── validations.ts
│       ├── prisma.ts
│       └── types.ts
├── .env                       # YOUR credentials
├── .env.example
├── package.json
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts
├── vitest.config.ts
├── README.md
├── LICENSE
├── PROJECT_SUMMARY.md
└── SETUP_VERIFICATION.md      # This file
```

---

## 🆘 Still Having Issues?

1. Check `PROJECT_SUMMARY.md` for known limitations
2. Verify all prerequisites are correct versions
3. Try creating a fresh PostgreSQL database:
   ```bash
   dropdb chimera_closet
   createdb chimera_closet
   npm run db:push
   npm run db:seed
   ```

4. Clear Next.js cache and reinstall:
   ```bash
   rm -rf .next node_modules package-lock.json
   npm install
   npm run dev
   ```

---

**Setup Guide Version**: 1.0  
**Last Updated**: 2026-01-XX
