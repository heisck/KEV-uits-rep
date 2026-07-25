# Quick Setup Guide

## Prerequisites

- Node.js 18+
- PostgreSQL database (local or cloud)
- Cloudinary account (free tier works)

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up PostgreSQL

### Option A: Local PostgreSQL

```bash
# Install PostgreSQL (Ubuntu/Debian)
sudo apt install postgresql

# Create database
sudo -u postgres createdb kev_db

# Create user (optional)
sudo -u postgres psql
CREATE USER kev_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE kev_db TO kev_user;
\q
```

### Option B: Cloud PostgreSQL

Use services like:
- [Neon](https://neon.tech) (free tier)
- [Supabase](https://supabase.com) (free tier)
- [Railway](https://railway.app) (PostgreSQL plugin)
- [ElephantSQL](https://www.elephantsql.com) (free tier)

## Step 3: Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
# PostgreSQL connection string
DATABASE_URL="postgresql://user:password@localhost:5432/kev_db?schema=public"

# Cloudinary (get from https://cloudinary.com/console)
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"
```

## Step 4: Initialize Database

```bash
npm run setup
```

This generates the Prisma client and pushes the schema to your database.

## Step 5: Run the App

```bash
npm run dev
```

Open:
- `http://localhost:3000` — Register students
- `http://localhost:3000/sessions` — View sync sessions

## Testing the API

### Bulk Request Students

```bash
curl -X POST http://localhost:3000/api/sync/request \
  -H "Content-Type: application/json" \
  -d '{
    "indexFrom": 1,
    "indexTo": 50,
    "requestedBy": "Test Device",
    "deviceInfo": "Test"
  }'
```

### Bulk Send Results

```bash
curl -X POST http://localhost:3000/api/sync/results \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "your-session-id",
    "results": [
      {
        "indexNumber": "1",
        "verified": true,
        "verifiedAt": "2026-07-23T14:30:00.000Z",
        "verifiedBy": "Lecturer A",
        "confidence": 0.95
      }
    ]
  }'
```

### View Sessions

```bash
curl http://localhost:3000/api/sync/sessions
```

## View Database

```bash
npm run db:studio
```

Opens Prisma Studio at `http://localhost:5555`.

## Troubleshooting

### "Cannot find module '@prisma/client'"

```bash
npm run db:generate
```

### Database connection error

- Check your `DATABASE_URL` in `.env`
- Verify PostgreSQL is running
- Test connection: `psql "your-database-url"`

### Cloudinary upload fails

- Verify credentials in `.env`
- Check Cloudinary dashboard for errors
- Ensure account is active

## Common Commands

```bash
npm run dev          # Development server
npm run build        # Production build
npm run start        # Production server
npm run setup        # Initial setup
npm run db:generate  # Regenerate Prisma client
npm run db:push      # Push schema changes
npm run db:studio    # Database GUI
npm run db:reset     # Reset database (WARNING: deletes all data)
```

## Next Steps

1. Register test students via the web UI
2. Test bulk request endpoint
3. Test bulk results endpoint with timestamps
4. Verify conflict resolution (send same student with different timestamps)
5. Deploy to production (Vercel + managed PostgreSQL)
