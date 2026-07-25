# Deployment Guide

## Deploying to Vercel (Recommended)

Vercel has **native Next.js support** — no Docker needed! It automatically handles:
- Building your app
- Serverless API routes
- Environment variables
- Auto-scaling
- Edge network CDN

### Step 1: Push to GitHub

Your code is already on GitHub at `heisck/KEV-uits-rep`.

### Step 2: Set Up PostgreSQL Database

Before deploying, you need a PostgreSQL database. Recommended options:

#### Option A: Vercel Postgres (Easiest)
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Create new project → Import your GitHub repo
3. Go to **Storage** tab → Create new Postgres database
4. Vercel automatically adds `POSTGRES_URL` to your environment

#### Option B: Neon (Free Tier)
1. Sign up at [neon.tech](https://neon.tech)
2. Create a new project
3. Copy the connection string

#### Option C: Supabase (Free Tier)
1. Sign up at [supabase.com](https://supabase.com)
2. Create a new project
3. Go to Settings → Database → Connection string
4. Copy the connection string

#### Option D: Railway
1. Sign up at [railway.app](https://railway.app)
2. Create new project → Add PostgreSQL
3. Copy the connection string from variables

### Step 3: Set Up Cloudinary

1. Sign up at [cloudinary.com](https://cloudinary.com) (free tier available)
2. Go to Dashboard → Copy your:
   - Cloud Name
   - API Key
   - API Secret

### Step 4: Deploy to Vercel

#### Via Vercel Dashboard (Easiest)

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your GitHub repository: `heisck/KEV-uits-rep`
3. Add Environment Variables:

```
DATABASE_URL=postgresql://user:password@host:5432/dbname?schema=public
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

4. Click **Deploy**
5. Wait for build to complete (~2-3 minutes)

#### Via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# For production deployment
vercel --prod
```

### Step 5: Add Environment Variables

#### Via Vercel Dashboard

1. Go to your project in Vercel Dashboard
2. Click **Settings** → **Environment Variables**
3. Add each variable:
   - `DATABASE_URL` (your PostgreSQL connection string)
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
4. Select environments: **Production**, **Preview**, **Development**
5. Click **Save**
6. **Redeploy** your app (Settings → Deployments → Latest deployment → Redeploy)

#### Via Vercel CLI

```bash
# Add environment variables
vercel env add DATABASE_URL
vercel env add CLOUDINARY_CLOUD_NAME
vercel env add CLOUDINARY_API_KEY
vercel env add CLOUDINARY_API_SECRET

# Pull environment variables to local .env
vercel env pull

# Redeploy
vercel --prod
```

### Step 6: Run Database Migrations

After deployment, you need to push the Prisma schema to your database:

#### Option A: From Local Machine

```bash
# Set DATABASE_URL in your local .env
# Then run:
npx prisma db push
```

#### Option B: Using Vercel's Remote Development

```bash
# Install Vercel CLI if not already
npm i -g vercel

# Link to your project
vercel link

# Run Prisma commands remotely
vercel env pull .env.local
npx prisma db push
```

#### Option C: Using a CI/CD Pipeline (Advanced)

Add a post-deploy script in `package.json`:

```json
{
  "scripts": {
    "postinstall": "prisma generate",
    "vercel-build": "prisma db push && next build"
  }
}
```

### Step 7: Verify Deployment

1. Open your Vercel URL (e.g., `https://kev-uits-rep.vercel.app`)
2. Test the registration page
3. Test the sessions page
4. Test API endpoints:
   ```bash
   curl https://your-app.vercel.app/api/sync/sessions
   ```

## Managing Environment Variables in Vercel

### View Current Variables

**Dashboard:**
- Project → Settings → Environment Variables

**CLI:**
```bash
vercel env ls
```

### Add New Variable

**Dashboard:**
- Settings → Environment Variables → Add New

**CLI:**
```bash
vercel env add VARIABLE_NAME
```

### Edit Variable

**Dashboard:**
- Settings → Environment Variables → Click on variable → Edit

**CLI:**
```bash
vercel env rm VARIABLE_NAME production
vercel env add VARIABLE_NAME
```

### Delete Variable

**Dashboard:**
- Settings → Environment Variables → Click trash icon

**CLI:**
```bash
vercel env rm VARIABLE_NAME production
```

### Variable Scopes

Vercel has three environments:
- **Production**: Live site (e.g., `your-app.vercel.app`)
- **Preview**: Pull request deployments
- **Development**: Local development with `vercel dev`

You can set different values for each environment.

## Alternative: Docker Deployment

If you want to self-host or use other platforms (Railway, DigitalOcean, etc.), use the included Dockerfile.

### Build Docker Image

```bash
docker build -t kev-student-system .
```

### Run Locally

```bash
docker run -p 3000:3000 \
  -e DATABASE_URL="postgresql://..." \
  -e CLOUDINARY_CLOUD_NAME="..." \
  -e CLOUDINARY_API_KEY="..." \
  -e CLOUDINARY_API_SECRET="..." \
  kev-student-system
```

### Deploy to Railway

1. Install Railway CLI: `npm i -g @railway/cli`
2. Login: `railway login`
3. Create project: `railway init`
4. Add PostgreSQL: `railway add`
5. Add environment variables: `railway variables set KEY=value`
6. Deploy: `railway up`

### Deploy to DigitalOcean App Platform

1. Push code to GitHub
2. Create new app in DigitalOcean
3. Connect GitHub repo
4. Add environment variables
5. Deploy

## Troubleshooting

### "Module not found" errors

```bash
# Ensure Prisma client is generated
npm run db:generate
```

### Database connection errors

- Verify `DATABASE_URL` is correct
- Check database is accessible from Vercel (may need to whitelist IPs)
- Test connection locally first

### Cloudinary upload fails

- Verify all three Cloudinary variables are set
- Check Cloudinary dashboard for errors
- Ensure account is active

### Build fails on Vercel

- Check build logs in Vercel Dashboard
- Ensure all environment variables are set
- Try redeploying

### Prisma schema not synced

```bash
# Push schema to database
npx prisma db push

# Or in production, use migrations
npx prisma migrate deploy
```

## Vercel-Specific Features

### Automatic Deployments

Every push to `main` branch automatically deploys to production.
Every pull request gets a preview deployment.

### Custom Domain

1. Vercel Dashboard → Project → Settings → Domains
2. Add your domain
3. Update DNS records as instructed

### Analytics & Monitoring

Vercel provides built-in:
- Analytics (page views, performance)
- Monitoring (errors, logs)
- Speed Insights

Enable in: Settings → Analytics

### Serverless Function Limits

Vercel serverless functions (API routes) have limits:
- **Hobby plan**: 10 seconds execution time
- **Pro plan**: 60 seconds execution time

For long-running operations (bulk sync), consider:
- Breaking into smaller batches
- Using background jobs (Vercel Cron)
- Upgrading to Pro plan

## Cost Estimate

### Vercel (Free Hobby Plan)
- Bandwidth: 100 GB/month
- Serverless function executions: 100 GB-hours
- Build minutes: 6,000 minutes/month

### PostgreSQL (Free Tiers)
- **Neon**: 0.5 GB storage, 190 compute hours/month
- **Supabase**: 500 MB storage, unlimited API requests
- **Vercel Postgres**: 256 MB storage (free tier)

### Cloudinary (Free Tier)
- 25 GB storage
- 25 GB bandwidth/month
- Unlimited transformations

**Total**: $0/month for small-scale usage!

## Production Checklist

- [ ] PostgreSQL database set up
- [ ] Cloudinary account configured
- [ ] All environment variables added to Vercel
- [ ] Database schema pushed (`npx prisma db push`)
- [ ] Test registration page works
- [ ] Test bulk sync endpoints work
- [ ] Custom domain configured (optional)
- [ ] Analytics enabled (optional)
- [ ] Monitoring alerts set up (optional)
