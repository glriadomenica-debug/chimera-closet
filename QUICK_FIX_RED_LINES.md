# Quick Fix for Red Underlines in VSCode

## Why Are There Red Lines?

The red underlines (TypeScript errors) appear because **node_modules hasn't been installed yet**. The TypeScript compiler can't find type definitions for Next.js, React, Prisma, etc.

---

## Solution: Install Dependencies

### Option 1: Standard Install (Recommended)

Open a **new terminal** in VSCode (`Ctrl + ~`) and run:

```bash
cd c:\Users\ASUS\.kiro\chimera-closet
npm install
```

This will install ~350 packages and should take 2-5 minutes.

---

### Option 2: If Standard Install Times Out

If you have slow internet or npm hangs, try:

```bash
# Increase timeout
npm config set fetch-timeout 600000

# Install with legacy peer deps
npm install --legacy-peer-deps
```

---

### Option 3: Install in Smaller Batches

If full install keeps failing, install critical packages first:

```bash
# Install Next.js and React
npm install next react react-dom

# Install Prisma
npm install @prisma/client
npm install -D prisma

# Install TypeScript
npm install -D typescript @types/node @types/react @types/react-dom

# Install remaining packages
npm install zod
npm install -D tailwindcss postcss autoprefixer vitest fast-check tsx eslint
```

---

## Verification

After successful install, the red lines should **disappear automatically** after:

1. VSCode restarts TypeScript server (happens automatically)
2. OR you reload VSCode: `Ctrl + Shift + P` → "Reload Window"

Check that `node_modules/` folder exists:

```bash
ls node_modules | head
```

Should show packages like: `@next`, `@prisma`, `@types`, `react`, etc.

---

## Alternative: Continue Without Installing

If you just want to **review the code** without running it:

1. **Ignore the red lines** - they're only IDE warnings, not actual file errors
2. The code is **structurally correct** - it will compile once dependencies are installed
3. Focus on reviewing:
   - Kiro steering docs: `/.kiro/steering/`
   - Specifications: `/.kiro/specs/`
   - README.md for architecture overview

---

## Common Red Line Errors & What They Mean

| Error Message | Cause | Fix |
|---------------|-------|-----|
| `Cannot find module 'next'` | Next.js not installed | `npm install next` |
| `Cannot find module '@prisma/client'` | Prisma not installed | `npm install @prisma/client` |
| `Cannot find name 'React'` | React types missing | `npm install -D @types/react` |
| `Could not find declaration file for 'zod'` | Zod not installed | `npm install zod` |

---

## Still Having Issues?

### Issue: npm install hangs indefinitely

**Cause**: Network congestion or npm registry issues

**Solutions**:
1. Cancel (`Ctrl + C`) and retry
2. Use different registry:
   ```bash
   npm config set registry https://registry.npmjs.org/
   npm install
   ```
3. Clear npm cache:
   ```bash
   npm cache clean --force
   npm install
   ```

---

### Issue: "EACCES: permission denied"

**Cause**: npm folder permissions

**Solution (Windows)**:
```bash
# Run PowerShell as Administrator
npm install -g npm@latest
npm install
```

---

### Issue: "gyp ERR!" or "node-gyp" errors

**Cause**: Missing build tools (safe to ignore for this project)

**Solution**: Add `--ignore-scripts` flag
```bash
npm install --ignore-scripts
```

---

## Expected Result After Install

Once `npm install` completes:

✅ `node_modules/` folder created (~350 packages)  
✅ `package-lock.json` file created  
✅ Red underlines disappear in VSCode  
✅ IntelliSense works (Ctrl + Space for autocomplete)  
✅ Type checking works (hover over variables shows types)

---

## Next Steps After Installing

1. **Generate Prisma Client**:
   ```bash
   npm run db:generate
   ```

2. **Reload VSCode**: `Ctrl + Shift + P` → "Developer: Reload Window"

3. **Verify TypeScript**: Open any `.ts` file - red lines should be gone

4. **Continue with setup**: Follow `SETUP_VERIFICATION.md` for database setup

---

**Quick Fix Version**: 1.0  
**Last Updated**: 2026-01-XX
