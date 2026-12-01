# ChimeraCloset Deployment Guide

This guide covers deploying ChimeraCloset to production environments.

---

## 🎯 Recommended Platform: Vercel

Vercel is the recommended deployment platform for Next.js applications.

### Prerequisites

- [ ] GitHub/GitLab/Bitbucket repository
- [ ] Vercel account ([signup here](https://vercel.com/signup))
- [ ] Production PostgreSQL database (see [Database Hosting](#database-hosting))

---

## 📦 Pre-Deployment Checklist

### 1. Environment Variables

Ensure your production environment has:

```bash
DATABASE_URL="postgresql://username:password@production-host:5432/chimera_closet?schema=public"
```

**Security Notes**:
- ⚠️ Never commit `.env` files to Git
- ✅ Use Vercel's Environment Variables UI
- ✅ Enable SSL for PostgreSQL connections (append `?sslmode=require`)

---

### 2. Build Verification

Test production build locally:

```bash
npm run build
```

**Expected Output**:
```
✓ Compiled successfully
✓ Collecting page data
✓ Generating static pages (3/3)
✓ Finalizing page optimization

Route (app)                              Size     First Load JS
┌ ○ /                                    5.2 kB         95.4 kB
├ ○ /api/catalog                         0 B            0 B
└ ○ /api/outfit/generate                 0 B            0 B
```

**If build fails**, check:
- TypeScript errors: `npx tsc --noEmit`
- ESLint errors: `npm run lint`
- Missing dependencies: `npm install`

---

### 3. Database Migration

Run Prisma migrations in production:

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to production database
npx prisma db push --accept-data-loss
```

⚠️ **Warning**: `--accept-data-loss` will clear existing data. For production migrations, use `prisma migrate deploy` instead.

---

### 4. Seed Production Database

```bash
npm run db:seed
```

Verify seeding:
```bash
psql $DATABASE_URL -c "SELECT category, COUNT(*) FROM \"ClothingItem\" GROUP BY category;"
```

---

## 🚀 Deployment: Vercel

### Method 1: Vercel CLI (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel --prod
   ```

4. **Set Environment Variables**
   ```bash
   vercel env add DATABASE_URL production
   # Paste your PostgreSQL connection string
   ```

5. **Redeploy with Environment**
   ```bash
   vercel --prod
   ```

---

### Method 2: Vercel Dashboard (GitHub Integration)

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/your-username/chimera-closet.git
   git push -u origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com/new](https://vercel.com/new)
   - Click "Import Git Repository"
   - Select your GitHub repo
   - Click "Import"

3. **Configure Environment Variables**
   - In Vercel dashboard: Settings → Environment Variables
   - Add `DATABASE_URL` for Production
   - Click "Save"

4. **Deploy**
   - Vercel automatically deploys on push to `main`
   - Visit your production URL: `https://chimera-closet.vercel.app`

---

## 🗄️ Database Hosting

### Option 1: Neon (Recommended for Postgres)

**Free Tier**: 0.5 GB storage, 1 database

1. **Sign up**: [neon.tech](https://neon.tech/)
2. **Create Project**: "chimera-closet-prod"
3. **Copy Connection String**:
   ```
   postgresql://username:password@ep-xxx.us-east-2.aws.neon.tech/chimera_closet?sslmode=require
   ```
4. **Add to Vercel**: Vercel Dashboard → Environment Variables → `DATABASE_URL`

---

### Option 2: Supabase

**Free Tier**: 500 MB storage, 2 databases

1. **Sign up**: [supabase.com](https://supabase.com/)
2. **Create Project**: "chimera-closet"
3. **Copy Connection String**: Settings → Database → Connection string (URI)
4. **Add to Vercel**

---

### Option 3: Railway

**Free Tier**: $5 credit/month

1. **Sign up**: [railway.app](https://railway.app/)
2. **New Project** → Add PostgreSQL
3. **Copy Connection String**: Variables → `DATABASE_URL`
4. **Add to Vercel**

---

## 🔐 Security Checklist

- [ ] **Environment Variables**: Never hardcode secrets in code
- [ ] **Database SSL**: Always use `?sslmode=require` in production
- [ ] **CORS**: Restrict API origins if needed (Next.js handles this by default)
- [ ] **Rate Limiting**: Not implemented (consider adding for production)
- [ ] **Input Validation**: ✅ Already implemented with Zod

---

## 📊 Post-Deployment Verification

### 1. Health Check

Visit your deployed URL and verify:

- [ ] Homepage loads without errors
- [ ] Weather API works: `https://your-app.vercel.app/api/catalog`
- [ ] Outfit generation works: Send POST to `/api/outfit/generate`

### 2. Test API Endpoint

```bash
curl https://your-app.vercel.app/api/outfit/generate \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "city": "Tokyo",
    "mood": "Melancholic Gothic",
    "lockedItemIds": []
  }'
```

**Expected**: JSON with `weather`, `outfit`, `scores`, `rationale`

### 3. Database Connection

```bash
psql $DATABASE_URL -c "SELECT COUNT(*) FROM \"ClothingItem\";"
# Expected: count = 45
```

---

## 🐛 Troubleshooting

### Issue: Build fails with "Cannot find module '@prisma/client'"

**Solution**: Add Prisma postinstall script

```json
// package.json
{
  "scripts": {
    "postinstall": "prisma generate"
  }
}
```

Then redeploy:
```bash
git commit -am "Add postinstall script"
git push
```

---

### Issue: 500 Error on API routes

**Solution**: Check Vercel logs

```bash
vercel logs --follow
```

Common causes:
- Missing `DATABASE_URL` environment variable
- Database connection refused (check SSL mode)
- Prisma client not generated (run `npm run db:generate`)

---

### Issue: Weather API times out

**Solution**: Open-Meteo is free and sometimes slow. The app has a 30-minute cache. If persistent, check:

```bash
curl https://api.open-meteo.com/v1/forecast?latitude=35.6895&longitude=139.6917&current=temperature_2m
```

If Open-Meteo is down, the app will use fallback mock weather.

---

## 📈 Performance Optimization (Optional)

### 1. Enable Vercel Analytics

```bash
npm install @vercel/analytics
```

Add to `src/app/layout.tsx`:
```typescript
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

### 2. Add Database Connection Pooling

For high traffic, use Prisma Data Proxy or PgBouncer:

```env
DATABASE_URL="postgresql://username:password@pooler.neon.tech/chimera_closet?sslmode=require&pgbouncer=true"
```

### 3. Enable Edge Caching

Add to API routes for static responses:

```typescript
export const dynamic = 'force-static';
export const revalidate = 3600; // Cache for 1 hour
```

---

## 🔄 Continuous Deployment

Vercel automatically deploys on every push to `main`. To customize:

### Deploy on Pull Requests

Vercel creates preview deployments for all PRs automatically.

### Deploy Specific Branches

In Vercel dashboard: Settings → Git → Production Branch → Select `production`

### Ignore Specific Files

Create `vercel.json`:
```json
{
  "github": {
    "silent": true
  },
  "ignoreCommand": "git diff --quiet HEAD^ HEAD ./src/"
}
```

---

## 📦 Alternative Platforms

### Netlify

```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod
```

Add `netlify.toml`:
```toml
[build]
  command = "npm run build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"
```

### Railway

```bash
railway login
railway init
railway up
```

Add `DATABASE_URL` in Railway dashboard → Variables.

### Self-Hosted (Docker)

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t chimera-closet .
docker run -p 3000:3000 -e DATABASE_URL=$DATABASE_URL chimera-closet
```

---

## 🎉 Deployment Complete!

Your ChimeraCloset app is now live. Share your URL:

```
🌐 https://chimera-closet.vercel.app
```

---

## 📝 Maintenance

### Updating Database Schema

1. Modify `prisma/schema.prisma`
2. Create migration:
   ```bash
   npx prisma migrate dev --name add_new_field
   ```
3. Deploy:
   ```bash
   git commit -am "Add new field"
   git push
   npx prisma migrate deploy  # On production server
   ```

### Adding New Items

Use the Catalog Modal UI (future feature) or seed script:
```bash
psql $DATABASE_URL -c "
  INSERT INTO \"ClothingItem\" (...)
  VALUES (...);
"
```

---

**Deployment Guide Version**: 1.0  
**Last Updated**: 2026-01-XX
