# ChimeraCloset Setup Checklist

Complete these steps in order to get ChimeraCloset running.

---

## ☑️ Step 1: Install Dependencies

```bash
cd c:\Users\ASUS\.kiro\chimera-closet
npm install
```

**Wait 5-10 minutes**. When done:
- [ ] `node_modules/` folder created
- [ ] No red lines in VSCode
- [ ] TypeScript IntelliSense works

**Troubleshooting**: See `INSTALL_INSTRUCTIONS.md`

---

## ☑️ Step 2: Install PostgreSQL

**Download & Install**:
1. Go to https://www.postgresql.org/download/windows/
2. Download PostgreSQL 16 installer
3. Run installer
4. **Remember the password you set!** (e.g., `postgres123`)
5. Keep default port: `5432`

**Verify**:
```bash
psql --version
# Should show: psql (PostgreSQL) 16.x
```

- [ ] PostgreSQL installed
- [ ] Can run `psql --version`
- [ ] Password saved somewhere safe

**Troubleshooting**: See `DATABASE_SETUP_GUIDE.md` - Step 1

---

## ☑️ Step 3: Create Database

**Option A - Automated Script**:
```bash
# Run PowerShell as Administrator
cd c:\Users\ASUS\.kiro\chimera-closet
.\setup-database.ps1
```

This script will:
- Create database
- Generate .env file
- Push schema
- Seed data
- Verify everything

**Option B - Manual Steps**:

```bash
# 1. Connect to PostgreSQL
psql -U postgres
# Enter your password

# 2. Create database
CREATE DATABASE chimera_closet;

# 3. Verify
\l
# Should see chimera_closet in list

# 4. Exit
\q
```

- [ ] Database `chimera_closet` created
- [ ] Can see it in `psql -U postgres -l`

**Troubleshooting**: See `DATABASE_SETUP_GUIDE.md` - Step 3

---

## ☑️ Step 4: Configure Environment

**Create .env file**:
```bash
copy .env.example .env
```

**Edit .env** (open in Notepad):
```env
DATABASE_URL="postgresql://postgres:postgres123@localhost:5432/chimera_closet?schema=public"
```

Replace `postgres123` with **your actual password**.

- [ ] `.env` file created
- [ ] Password matches PostgreSQL installation
- [ ] No spaces or quotes issues

**Troubleshooting**: See `DATABASE_SETUP_GUIDE.md` - Step 4

---

## ☑️ Step 5: Generate Prisma Client

```bash
npm run db:generate
```

**Expected**:
```
✔ Generated Prisma Client (6.2.1) to ./node_modules/@prisma/client
```

- [ ] Command completed without errors
- [ ] `node_modules/@prisma/client` folder created

**Troubleshooting**: If error, check `.env` file has correct credentials

---

## ☑️ Step 6: Push Database Schema

```bash
npm run db:push
```

**Expected**:
```
🚀 Your database is now in sync with your Prisma schema.
```

This creates the `ClothingItem` table.

- [ ] Command completed successfully
- [ ] No connection errors

**Verify**:
```bash
psql -U postgres -d chimera_closet -c "\dt"
# Should show ClothingItem table
```

**Troubleshooting**: See `DATABASE_SETUP_GUIDE.md` - Step 6

---

## ☑️ Step 7: Seed Database

```bash
npm run db:seed
```

**Expected**:
```
Starting seed...
Seeded 45 items
TOP: 9 items
BOTTOM: 9 items
OUTERWEAR: 9 items
FOOTWEAR: 9 items
ACCESSORY: 9 items
```

- [ ] 45 items seeded
- [ ] All 5 categories have 9 items each

**Verify**:
```bash
psql -U postgres -d chimera_closet -c "SELECT COUNT(*) FROM \"ClothingItem\";"
# Should show: 45
```

**Troubleshooting**: See `DATABASE_SETUP_GUIDE.md` - Step 8

---

## ☑️ Step 8: Run Tests

```bash
npm test
```

**Expected**:
```
✓ 8 tests passed (5,500+ runs)
Duration: ~9s
```

- [ ] All 8 PBT tests pass
- [ ] No errors in test output
- [ ] Duration under 15 seconds

**Troubleshooting**: If tests fail, database might not be seeded properly. Re-run `npm run db:seed`

---

## ☑️ Step 9: Start Development Server

```bash
npm run dev
```

**Expected**:
```
▲ Next.js 15.1.6
- Local: http://localhost:3000
✓ Ready in 2.1s
```

- [ ] Server starts without errors
- [ ] Can access http://localhost:3000
- [ ] Homepage shows setup instructions

**Keep this terminal running!**

---

## ☑️ Step 10: Test API Endpoints

**Open a NEW terminal** and test:

```bash
# Test 1: Get catalog
curl http://localhost:3000/api/catalog
# Should return JSON with 45 items

# Test 2: Generate outfit
curl -X POST http://localhost:3000/api/outfit/generate -H "Content-Type: application/json" -d "{\"city\":\"Tokyo\",\"mood\":\"Melancholic Gothic\",\"lockedItemIds\":[]}"
# Should return outfit with weather, scores, rationale
```

- [ ] Catalog returns 45 items
- [ ] Outfit generation works
- [ ] No 500 errors

**Troubleshooting**: Check terminal for error messages

---

## ✅ Final Verification

Run this complete check:

```bash
# 1. Check database
psql -U postgres -d chimera_closet -c "SELECT COUNT(*) FROM \"ClothingItem\";"
# Expected: 45

# 2. Check tests
npm test
# Expected: 8 passing

# 3. Check server (in browser)
# Go to: http://localhost:3000
# Expected: ChimeraCloset page loads
```

**All working?** 🎉 Setup complete!

---

## 📋 Quick Reference

### Common Commands

```bash
# Start database
Get-Service postgresql* | Start-Service

# Connect to database
psql -U postgres -d chimera_closet

# Reset database (clear all data)
psql -U postgres -d chimera_closet -c "TRUNCATE TABLE \"ClothingItem\" RESTART IDENTITY CASCADE;"
npm run db:seed

# View all items
psql -U postgres -d chimera_closet -c "SELECT name, category FROM \"ClothingItem\";"

# Start dev server
npm run dev

# Run tests
npm test

# Generate Prisma client
npm run db:generate
```

---

## 🆘 Still Having Issues?

### Database Won't Connect
→ See `DATABASE_SETUP_GUIDE.md` - Troubleshooting section

### npm install Fails
→ See `INSTALL_INSTRUCTIONS.md`

### Red Lines in VSCode
→ See `QUICK_FIX_RED_LINES.md`

### Tests Fail
→ Check database has 45 items:
```bash
psql -U postgres -d chimera_closet -c "SELECT COUNT(*) FROM \"ClothingItem\";"
```

### Server Won't Start
→ Check `.env` file exists and has correct DATABASE_URL

---

## 📂 Documentation Index

| File | Purpose |
|------|---------|
| `README.md` | Main project documentation |
| `DATABASE_SETUP_GUIDE.md` | **Detailed database setup** |
| `INSTALL_INSTRUCTIONS.md` | Fix npm install issues |
| `SETUP_VERIFICATION.md` | Verify installation worked |
| `QUICK_FIX_RED_LINES.md` | Fix TypeScript errors |
| `SETUP_CHECKLIST.md` | This file - quick steps |

---

**Estimated Time**: 30-45 minutes for complete setup

**Last Updated**: 2026-01-XX
