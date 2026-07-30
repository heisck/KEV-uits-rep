# KEV Student Management System

A synchronization service for student data and face verification results. External devices bulk-download student data for offline use, perform verifications, then bulk-upload results when reconnected.

## How It Works

1. **Register students** via the web interface (upload photo + enter details)
2. **External devices** bulk-request student data by index number range → receives data + images as base64 for offline caching
3. **Offline verification** happens on the device (face comparison, NFC scan, etc.)
4. **Bulk send results** when done → system stores results with timestamps
5. **Conflict resolution**: If the same student is verified by multiple devices, the **latest timestamp wins**

## Tech Stack

- **Next.js 15** (App Router, TypeScript)
- **Tailwind CSS** (pill-shaped inputs, clean design)
- **Prisma + PostgreSQL** (fast external database)
- **Cloudinary** (image storage, served as base64 for offline use)

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/kev_db?schema=public"
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"
```

### 3. Initialize Database

```bash
npm run setup
```

### 4. Run

```bash
npm run dev
```

- `http://localhost:3000` — Student registration
- `http://localhost:3000/sessions` — Sync sessions overview

## API Endpoints

### 1. Bulk Request Student Data

**POST** `/api/sync/request`

External device requests student data for offline caching.

```json
{
  "indexFrom": 1,
  "indexTo": 50,
  "requestedBy": "Lecturer A",
  "deviceInfo": "Samsung Galaxy Tab S9"
}
```

**Response:**
```json
{
  "success": true,
  "sessionId": "clx...",
  "count": 20,
  "data": [
    {
      "id": "clx...",
      "firstName": "John",
      "lastName": "Doe",
      "indexNumber": "12345",
      "studentId": "STU-001",
      "nfcCode": "NFC-ABC-123",
      "imageUrl": "https://res.cloudinary.com/.../original.jpg",
      "faceUrl": "https://res.cloudinary.com/.../c_limit,w_800,q_auto:good,f_jpg/original.jpg"
    }
  ]
}
```

Returns **image URLs, not image bytes**. `faceUrl` is a Cloudinary derivative of
`imageUrl` — capped at 800px, quality-optimized, and normalized to JPEG for
OpenCV-based consumers — typically 60–120 KB versus several MB for the original.

Clients that need offline copies should fetch `faceUrl` themselves, concurrently
and with their own caching. Inlining the bytes here made the response scale with
roster size and exceeded Vercel's 4.5 MB body cap almost immediately.

### 2. Bulk Send Verification Results

**POST** `/api/sync/results`

External device sends back all verification results after a session.

```json
{
  "sessionId": "clx...",
  "results": [
    {
      "indexNumber": "12345",
      "verified": true,
      "verifiedAt": "2026-07-23T14:30:00.000Z",
      "verifiedBy": "Lecturer A",
      "confidence": 0.95,
      "metadata": "Face matched"
    },
    {
      "indexNumber": "12346",
      "verified": false,
      "verifiedAt": "2026-07-23T14:35:00.000Z",
      "verifiedBy": "Lecturer A",
      "confidence": 0.3,
      "metadata": "No match"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Processed 18 results, 2 conflicts resolved",
  "processed": 18,
  "conflicts": 2,
  "data": [...],
  "conflictDetails": [
    {
      "indexNumber": "12347",
      "reason": "Older than existing verification",
      "existingTime": "2026-07-23T16:00:00.000Z",
      "newTime": "2026-07-23T14:00:00.000Z"
    }
  ]
}
```

**Conflict Resolution:**
- If the same student is verified multiple times (by different devices/lecturers), the system keeps the result with the **latest `verifiedAt` timestamp**
- Older results are rejected and reported in `conflictDetails`

### 3. List Sync Sessions

**GET** `/api/sync/sessions?status=completed&limit=50`

View all sync sessions and their status.

### 4. Register Student (Web UI)

**POST** `/api/students` — Used by the registration page.

### 5. Upload Image (Web UI)

**POST** `/api/upload` — Used by the registration page to upload to Cloudinary.

## Database Schema

### Student
- `firstName`, `lastName`, `indexNumber` (unique), `studentId`, `nfcCode` (unique), `imageUrl`

### SyncSession
- `indexFrom`, `indexTo`, `requestedAt`, `requestedBy`, `deviceInfo`, `status`, `studentCount`

### VerificationResult
- `indexNumber`, `verified`, `verifiedAt` (client timestamp), `verifiedBy`, `confidence`, `metadata`
- **Conflict resolution**: latest `verifiedAt` wins

## Integration Flow

```
┌─────────────┐    POST /api/sync/request     ┌──────────────┐
│  External    │ ────────────────────────────► │  KEV System  │
│  Device      │   { indexFrom, indexTo }      │  (this app)  │
│              │ ◄──────────────────────────── │              │
│              │   { students + base64 images } │              │
│              │                               │              │
│  (offline    │                               │              │
│   verification)                              │              │
│              │                               │              │
│              │    POST /api/sync/results     │              │
│              │ ────────────────────────────► │              │
│              │   { results with timestamps } │              │
│              │ ◄──────────────────────────── │              │
│              │   { processed + conflicts }   │              │
└─────────────┘                               └──────────────┘
```

## Available Commands

```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run start        # Start production server
npm run setup        # Initial setup (prisma generate + db push)
npm run db:generate  # Regenerate Prisma client
npm run db:push      # Push schema to database
npm run db:studio    # Open Prisma Studio
npm run db:reset     # Reset database (deletes all data)
```
