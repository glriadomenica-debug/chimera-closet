# ChimeraCloset Quick Start

**Get up and running in 10 minutes!**

---

## 🚀 Fast Track Setup

### 1. Install Dependencies (5 min)

```bash
cd c:\Users\ASUS\.kiro\chimera-closet
npm install
```

Wait for completion. ☕

---

### 2. Install PostgreSQL (3 min)

**Download**: https://www.postgresql.org/download/windows/

During install:
- Port: `5432` ✅
- Password: `postgres123` (remember this!)

**Verify**:
```bash
psql --version
```

---

### 3. Run Setup Script (2 min)

```bash
.\setup-database.ps1
```

**Enter when prompted**:
- Username: `postgres`
- Password: (what you set above)

Script will:
- ✅ Create database
- ✅ Create .env file
- ✅ Push schema
- ✅ Seed 45 items

---

### 4. Start Server (10 sec)

```bash
npm run dev
```

**Open**: http://localhost:3000

---

## ✅ You're Done!

### Test the API:

```bash
# Get all items
curl http://localhost:3000/api/catalog

# Generate outfit
curl -X POST http://localhost:3000/api/outfit/generate ^
  -H "Content-Type: application/json" ^
  -d "{\"city\":\"Tokyo\",\"mood\":\"Melancholic Gothic\",\"lockedItemIds\":[]}"
```

---

## 🆘 Something Broke?

### npm install hangs
→ Read `INSTALL_INSTRUCTIONS.md`

### Database errors
→ Read `DATABASE_SETUP_GUIDE.md`

### Red lines in code
→ Read `QUICK_FIX_RED_LINES.md`

### Need step-by-step
→ Read `SETUP_CHECKLIST.md`

---

## 📚 Full Documentation

| File | Purpose |
|------|---------|
| `README.md` | Complete project docs |
| `SETUP_CHECKLIST.md` | Detailed step-by-step |
| `DATABASE_SETUP_GUIDE.md` | Full database guide |
| `KIRO_USAGE_REPORT.md` | How Kiro was used |

---

**Next**: Build the UI (see `tasks.md` Phase 7-15) or deploy to production (`DEPLOYMENT_GUIDE.md`)
