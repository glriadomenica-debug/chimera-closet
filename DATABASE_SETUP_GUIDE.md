# Complete Database Setup Guide

This guide walks you through setting up PostgreSQL for ChimeraCloset from scratch.

---

## 📋 Prerequisites

Before starting, you need:
- ✅ PostgreSQL installed (version 14+)
- ✅ npm dependencies installed (`npm install` completed)

---

## Step 1: Install PostgreSQL

### Windows Installation

**Download PostgreSQL**:
1. Go to https://www.postgresql.org/download/windows/
2. Download the installer (PostgreSQL 16 recommended)
3. Run the installer

**During Installation**:
- **Port**: Leave as default `5432`
- **Password**: Set a password (e.g., `postgres123`)
- **Remember this password** - you'll need it later!
- Install **pgAdmin 4** (GUI tool)
- Install **Stack Builder** (optional)

**Verify Installation**:
```bash
# Open PowerShell and test
psql --version
# Should show: psql (PostgreSQL) 16.x
```

**If "psql not found"**, add to PATH:
1. Find PostgreSQL bin folder (usually `C:\Program Files\PostgreSQL\16\bin`)
2. Add to System PATH:
   - Right-click "This PC" → Properties
   - Advanced system settings → Environment Variables
   - Edit "Path" variable
   - Add: `C:\Program Files\PostgreSQL\16\bin`
3. Restart PowerShell

---

## Step 2: Start PostgreSQL Service

### Check if PostgreSQL is Running

```bash
# PowerShell (Run as Administrator)
Get-Service postgresql*
```

**Expected Output**:
```
Status   Name               DisplayName
------   ----               -----------
Running  postgresql-x64-16  postgresql-x64-16 - PostgreSQL Server 16
```

### If Stopped, Start It:

```bash
Start-Service postgresql-x64-16
```

---

## Step 3: Create the Database

### Option A: Using Command Line (psql)

**Open PowerShell and connect to PostgreSQL**:

```bash
# Connect as postgres superuser
psql -U postgres
# Enter password when prompted
```

**Create the database**:

```sql
-- Create database
CREATE DATABASE chimera_closet;

-- Verify it was created
\l
-- You should see chimera_closet in the list

-- Connect to the new database
\c chimera_closet

-- Exit psql
\q
```

### Option B: Using pgAdmin 4 (GUI)

1. Open **pgAdmin 4** (search in Start menu)
2. Enter master password (set during install)
3. Expand **Servers** → **PostgreSQL 16**
4. Right-click **Databases** → **Create** → **Database**
5. Enter database name: `chimera_closet`
6. Click **Save**

---

## Step 4: Create `.env` File

**Copy the example file**:

```bash
cd c:\Users\ASUS\.kiro\chimera-closet
copy .env.example .env
```

**Edit `.env` file** (open in Notepad or VSCode):

Replace this:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/chimera_closet?schema=public"
```

With your actual credentials:
```env
DATABASE_URL="postgresql://postgres:postgres123@localhost:5432/chimera_closet?schema=public"
```

**Breakdown**:
- `postgres` = username (default PostgreSQL user)
- `postgres123` = your password (set during installation)
- `localhost` = server (your computer)
- `5432` = PostgreSQL default port
- `chimera_closet` = database name
- `schema=public` = schema (default)

**Save the file** and close it.

---

## Step 5: Generate Prisma Client

This creates the TypeScript types from the database schema:

```bash
npm run db:generate
```

**Expected Output**:
```
✔ Generated Prisma Client (6.2.1) to ./node_modules/@prisma/client in 234ms
```

**What this does**:
- Reads `prisma/schema.prisma`
- Generates TypeScript types
- Creates Prisma client in `node_modules/@prisma/client`

---

## Step 6: Push Schema to Database

This creates the tables in PostgreSQL:

```bash
npm run db:push
```

**Expected Output**:
```
Environment variables loaded from .env
Prisma schema loaded from prisma\schema.prisma
Datasource "db": PostgreSQL database "chimera_closet", schema "public" at "localhost:5432"

🚀  Your database is now in sync with your Prisma schema. Done in 1.23s

✔ Generated Prisma Client (6.2.1) to .\node_modules\@prisma\client in 189ms
```

**What this does**:
- Connects to PostgreSQL using your `.env` DATABASE_URL
- Creates the `ClothingItem` table
- Creates the `Category` enum type

---

## Step 7: Verify Database Structure

**Check tables were created**:

```bash
# Connect to database
psql -U postgres -d chimera_closet

# List all tables
\dt

# Should show:
#              List of relations
#  Schema |      Name      | Type  |  Owner
# --------+----------------+-------+----------
#  public | ClothingItem   | table | postgres
```

**View table structure**:

```sql
-- Describe ClothingItem table
\d "ClothingItem"

-- You should see columns:
-- id, name, category, colorHex, warmthLevel, waterResistant,
-- fabric, moodTags, imageUrl, price, brand, createdAt, updatedAt
```

**Exit psql**:
```sql
\q
```

---

## Step 8: Seed the Database

This adds 45 fashion items to the database:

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

**What this does**:
- Runs `prisma/seed.ts`
- Clears existing data
- Inserts 45 clothing items (9 per category)
- Each item has: name, color, warmth level, mood tags, SVG image

---

## Step 9: Verify Data Was Seeded

**Check item count**:

```bash
psql -U postgres -d chimera_closet -c "SELECT COUNT(*) FROM \"ClothingItem\";"
```

**Expected**:
```
 count
-------
    45
```

**Check items by category**:

```bash
psql -U postgres -d chimera_closet -c "SELECT category, COUNT(*) FROM \"ClothingItem\" GROUP BY category ORDER BY category;"
```

**Expected**:
```
  category  | count
------------+-------
 ACCESSORY  |     9
 BOTTOM     |     9
 FOOTWEAR   |     9
 OUTERWEAR  |     9
 TOP        |     9
```

**View sample items**:

```bash
psql -U postgres -d chimera_closet -c "SELECT name, category, \"colorHex\", \"warmthLevel\" FROM \"ClothingItem\" LIMIT 5;"
```

**Expected**:
```
        name         | category | colorHex | warmthLevel
---------------------+----------+----------+-------------
 Burgundy Turtleneck | TOP      | #7C2E3D  |           3
 Black Oversized ... | TOP      | #1A1A1A  |           2
 Cream Linen Shirt   | TOP      | #F5F5DC  |           1
 Neon Yellow Crop... | TOP      | #FFFF00  |           1
 Forest Green Swe... | TOP      | #228B22  |           3
```

---

## ✅ Full Setup Verification

Run this complete check:

```bash
# 1. Check PostgreSQL is running
Get-Service postgresql*

# 2. Check database exists
psql -U postgres -l | findstr chimera_closet

# 3. Check tables exist
psql -U postgres -d chimera_closet -c "\dt"

# 4. Check data count
psql -U postgres -d chimera_closet -c "SELECT COUNT(*) FROM \"ClothingItem\";"

# 5. Check categories
psql -U postgres -d chimera_closet -c "SELECT category, COUNT(*) FROM \"ClothingItem\" GROUP BY category;"
```

**All checks pass?** ✅ Database is ready!

---

## 🐛 Troubleshooting

### Error: "psql: command not found"

**Problem**: PostgreSQL not in PATH

**Solution**:
```bash
# Use full path
"C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres
```

Or add to PATH (see Step 1).

---

### Error: "password authentication failed"

**Problem**: Wrong password in `.env`

**Solution**:
1. Open `.env` file
2. Check password matches what you set during PostgreSQL installation
3. Try connecting manually:
   ```bash
   psql -U postgres
   # If this fails, password is wrong
   ```

**Reset password**:
```bash
# Connect as postgres
psql -U postgres

# Change password
ALTER USER postgres PASSWORD 'newpassword123';

# Update .env with new password
```

---

### Error: "database does not exist"

**Problem**: Database not created yet

**Solution**:
```bash
# Connect to postgres
psql -U postgres

# Create database
CREATE DATABASE chimera_closet;

# Verify
\l
\q
```

Then retry `npm run db:push`.

---

### Error: "connection refused"

**Problem**: PostgreSQL service not running

**Solution**:
```bash
# Check status
Get-Service postgresql*

# Start service
Start-Service postgresql-x64-16

# Or use GUI: Services → postgresql-x64-16 → Start
```

---

### Error: "Port 5432 already in use"

**Problem**: Another service using the port

**Solution**:
```bash
# Find what's using port 5432
netstat -ano | findstr :5432

# Kill the process (replace PID)
taskkill /PID <process_id> /F

# Or change PostgreSQL port in postgresql.conf
```

---

### Error: "schema does not exist"

**Problem**: Schema not created

**Solution**:
```bash
# Connect to database
psql -U postgres -d chimera_closet

# Create schema
CREATE SCHEMA IF NOT EXISTS public;

# Exit and retry
\q
npm run db:push
```

---

### Error: "Prisma Client not generated"

**Problem**: Missing Prisma client

**Solution**:
```bash
npm run db:generate
```

---

## 🔄 Reset Database (Clean Slate)

If you need to start over:

```bash
# Option 1: Drop and recreate database
psql -U postgres -c "DROP DATABASE chimera_closet;"
psql -U postgres -c "CREATE DATABASE chimera_closet;"
npm run db:push
npm run db:seed

# Option 2: Clear all data only
psql -U postgres -d chimera_closet -c "TRUNCATE TABLE \"ClothingItem\" RESTART IDENTITY CASCADE;"
npm run db:seed
```

---

## 📊 Database GUI Tools

### pgAdmin 4 (Installed with PostgreSQL)

1. Open pgAdmin 4
2. Connect to PostgreSQL 16 server
3. Navigate: Servers → PostgreSQL 16 → Databases → chimera_closet → Schemas → public → Tables
4. Right-click **ClothingItem** → View/Edit Data → All Rows
5. See all 45 items in a spreadsheet view

### DBeaver (Alternative Free Tool)

1. Download from https://dbeaver.io/
2. New Connection → PostgreSQL
3. Enter:
   - Host: `localhost`
   - Port: `5432`
   - Database: `chimera_closet`
   - Username: `postgres`
   - Password: (your password)
4. Test Connection → Finish
5. Browse tables visually

---

## 🎯 Next Steps After Database Setup

Once database is ready:

1. **Run Tests**:
   ```bash
   npm test
   ```
   Should show 8 passing PBT tests with 5,500+ runs

2. **Start Dev Server**:
   ```bash
   npm run dev
   ```
   Open http://localhost:3000

3. **Test API**:
   ```bash
   # Test catalog endpoint
   curl http://localhost:3000/api/catalog

   # Test outfit generation
   curl -X POST http://localhost:3000/api/outfit/generate -H "Content-Type: application/json" -d "{\"city\":\"Tokyo\",\"mood\":\"Melancholic Gothic\",\"lockedItemIds\":[]}"
   ```

---

## 📝 Quick Reference Commands

```bash
# PostgreSQL service
Get-Service postgresql*
Start-Service postgresql-x64-16
Stop-Service postgresql-x64-16

# Connect to database
psql -U postgres -d chimera_closet

# View tables
\dt

# View data
SELECT * FROM "ClothingItem" LIMIT 10;

# Count items
SELECT COUNT(*) FROM "ClothingItem";

# Exit psql
\q

# Prisma commands
npm run db:generate    # Generate Prisma client
npm run db:push        # Sync schema to database
npm run db:seed        # Seed database with data

# Reset database
npx prisma migrate reset  # Drops DB, recreates, seeds
```

---

## ✅ Success Checklist

- [ ] PostgreSQL installed and running
- [ ] Database `chimera_closet` created
- [ ] `.env` file configured with correct credentials
- [ ] `npm run db:generate` completed successfully
- [ ] `npm run db:push` created tables
- [ ] `npm run db:seed` added 45 items
- [ ] Can connect via `psql -U postgres -d chimera_closet`
- [ ] Query returns 45 items: `SELECT COUNT(*) FROM "ClothingItem";`

**All checked?** 🎉 Database setup complete!

---

**Guide Version**: 1.0  
**Last Updated**: 2026-01-XX  
**Estimated Time**: 15-20 minutes
