# Installation Instructions - Fix Red Lines

## Why Red Lines Appear

Your VSCode shows red lines like:
```typescript
import { NextRequest, NextResponse } from 'next/server'; // ❌ Red line
import type { Metadata } from 'next';                    // ❌ Red line
import { Inter, Playfair_Display } from 'next/font/google'; // ❌ Red line
```

**Reason**: The `node_modules/` folder doesn't exist yet. TypeScript can't find the type definitions.

**This is 100% normal** for a fresh project before running `npm install`.

---

## ✅ Solution: Install Dependencies Manually

Since automated `npm install` is timing out on your machine, here's how to do it manually:

### Step 1: Open a Fresh Terminal

1. Close all terminals in VSCode
2. Press `` Ctrl + ` `` to open a new terminal
3. Navigate to project: `cd c:\Users\ASUS\.kiro\chimera-closet`

### Step 2: Run npm install

**Try this command**:
```bash
npm install
```

**Wait 5-10 minutes**. You'll see progress like:
```
⠙ reify:react: timing reifyNode:node_modules/react Completed in 234ms
```

This is normal - npm downloads ~350 packages.

---

## 🔧 If npm install Hangs or Fails

### Option A: Increase Timeout

```bash
npm config set fetch-timeout 600000
npm config set fetch-retries 5
npm install
```

### Option B: Use Different Registry

```bash
npm config set registry https://registry.npmmirror.com
npm install
```

Then switch back:
```bash
npm config set registry https://registry.npmjs.org/
```

### Option C: Install Without Optional Dependencies

```bash
npm install --no-optional --legacy-peer-deps
```

### Option D: Clear Cache and Retry

```bash
npm cache clean --force
npm install
```

---

## 🚀 After Successful Install

Once `npm install` finishes:

1. **Check node_modules exists**:
   ```bash
   dir node_modules
   ```
   Should show folders like `@next`, `@prisma`, `react`, `zod`, etc.

2. **Reload VSCode**:
   - Press `Ctrl + Shift + P`
   - Type "Reload Window"
   - Press Enter

3. **Red lines disappear** ✅

---

## 🎯 Verify TypeScript Works

Open any file (e.g., `src/app/layout.tsx`) and:

1. **Hover over imports** - should show type info
2. **Press Ctrl + Space** - should show autocomplete
3. **No red underlines** on imports

Example:
```typescript
import type { Metadata } from 'next'; // ✅ No error
```

---

## 🛠️ Alternative: Manual Package Download

If npm still doesn't work, you can manually download `node_modules`:

### Step 1: Download from Another Machine

If you have another computer with working npm:

```bash
npm install
zip -r node_modules.zip node_modules
# Transfer node_modules.zip to your machine
```

### Step 2: Extract

```bash
unzip node_modules.zip
# Or use 7-Zip on Windows
```

---

## 📋 What Gets Installed

After successful install, you'll have:

- `node_modules/` folder (~350 packages, ~300 MB)
- `package-lock.json` file (dependency tree)

**Key packages**:
- `next` (Next.js framework)
- `react` & `react-dom` (React library)
- `@prisma/client` (Database ORM)
- `typescript` (TypeScript compiler)
- `@types/react`, `@types/node` (Type definitions)
- `zod` (Validation library)
- `tailwindcss` (CSS framework)
- `vitest`, `fast-check` (Testing)

---

## ⚡ Quick Check: Is npm Working?

Test npm connectivity:

```bash
npm ping
```

**Expected**: "Ping success: ..."

If this fails, your npm registry is unreachable. Try:

```bash
npm config get registry
# Should show: https://registry.npmjs.org/
```

---

## 🎓 Understanding the Errors

### Error 1: "Cannot find module 'next/server'"

```typescript
import { NextRequest } from 'next/server'; // ❌
```

**Cause**: `node_modules/next/` doesn't exist

**Fix**: Install `next` package:
```bash
npm install next@15.1.6
```

---

### Error 2: "Cannot find module 'next'"

```typescript
import type { Metadata } from 'next'; // ❌
```

**Cause**: Same as above - `next` package missing

**Fix**: Same as Error 1

---

### Error 3: "Cannot find module 'next/font/google'"

```typescript
import { Inter } from 'next/font/google'; // ❌
```

**Cause**: `next/font` is part of Next.js 13+ package

**Fix**: Install complete Next.js:
```bash
npm install next react react-dom
```

---

## 🔥 Nuclear Option: Fresh Start

If nothing works, start completely fresh:

```bash
# Delete everything
rmdir /s node_modules
del package-lock.json

# Reinstall
npm install
```

---

## 📞 Still Stuck?

### Check Your Environment

```bash
# Node version (should be 18+)
node --version

# npm version (should be 9+)
npm --version

# Check internet connection
ping registry.npmjs.org
```

### Common Issues

| Issue | Solution |
|-------|----------|
| "npm not found" | Reinstall Node.js from nodejs.org |
| "EACCES permission denied" | Run PowerShell as Administrator |
| "ETIMEDOUT" | Check firewall/proxy settings |
| "ERESOLVE unable to resolve dependency tree" | Use `--legacy-peer-deps` flag |

---

## ✅ Success Indicators

You'll know it worked when:

1. ✅ `node_modules/` folder exists
2. ✅ `package-lock.json` file created
3. ✅ No red lines in TypeScript files
4. ✅ IntelliSense shows suggestions (Ctrl + Space)
5. ✅ Hover shows type info

---

## 🎉 After Installation

Once dependencies are installed, continue with:

1. Generate Prisma client: `npm run db:generate`
2. Set up database: See `SETUP_VERIFICATION.md`
3. Run tests: `npm test`
4. Start dev server: `npm run dev`

---

**Last Updated**: 2026-01-XX  
**Estimated Install Time**: 5-10 minutes (with good internet)
