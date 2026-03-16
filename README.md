# Auto Uploader

Upload videos to YouTube directly from a Google Sheet. Connect your Google account, paste a sheet URL, and upload videos one by one with a single click.

## How It Works

1. Sign in with your Google account
2. Paste a Google Sheet URL on the dashboard
3. The app reads the sheet and displays rows as a table
4. Click "Upload" on any row to download the video and upload it to YouTube

### Expected Sheet Format

Your Google Sheet should have these column headers (case-insensitive):

| Title | Description | Video URL | Thumbnail URL |
|-------|-------------|-----------|---------------|
| My Video | A description | https://example.com/video.mp4 | https://example.com/thumb.jpg |

## Prerequisites

### Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select an existing one)
3. Enable these APIs:
   - **Google Sheets API**
   - **YouTube Data API v3**
4. Go to **APIs & Services > Credentials**
5. Create an **OAuth 2.0 Client ID** (Web application)
   - Add `http://localhost:3000` to Authorized JavaScript origins
   - Add `http://localhost:3000/api/auth/callback/google` to Authorized redirect URIs
6. Go to **OAuth consent screen** and configure it:
   - Add test users (your Google account email)
   - Add the required scopes: `spreadsheets.readonly`, `youtube.upload`

### Important Limitations

- **YouTube API Quota**: Default is 10,000 units/day. Each upload costs 1,600 units (~6 uploads/day). [Apply for quota increase](https://support.google.com/youtube/contact/yt_api_form) for production use.
- **App Verification**: Unverified apps can only upload **private** videos and are limited to 100 test users. Public video uploads require [Google verification](https://support.google.com/cloud/answer/9110914).

## Setup

### Dev Container (Recommended)

The easiest way to get started. Works in both **VS Code** and **Cursor**.

1. Install the [Dev Containers extension](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers) and make sure Docker is running
2. Open this project -- you'll see a prompt: **"Reopen in Container"**. Click it.
3. The container builds, installs dependencies, generates the Prisma client, and runs migrations automatically
4. A `.env.local` file is created from the template on first run. Fill in your credentials:

```bash
# Generate these inside the container terminal:
npx auth secret                  # writes AUTH_SECRET to .env.local
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# paste the output into ENCRYPTION_KEY in .env.local

# Then add your Google OAuth values:
# GOOGLE_CLIENT_ID=...
# GOOGLE_CLIENT_SECRET=...
```

5. The dev server starts automatically on port 3000. Open [http://localhost:3000](http://localhost:3000).

### Local Development (without containers)

```bash
# Install dependencies
npm install

# Copy env template and fill in your values
cp .env.local.example .env.local

# Generate encryption key
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# Paste the output into ENCRYPTION_KEY in .env.local

# Generate auth secret
npx auth secret
# This writes AUTH_SECRET to .env.local

# Set up the database
npx prisma migrate dev

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to get started.

### Docker (Production)

```bash
# Copy env template and fill in your values
cp .env.local.example .env.local

# Build and run
docker compose up --build

# Or run detached
docker compose up --build -d
```

The app will be available at [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
├── app/
│   ├── page.tsx                          # Landing / sign-in page
│   ├── dashboard/page.tsx                # Main dashboard
│   └── api/
│       ├── auth/[...nextauth]/route.ts   # NextAuth handler
│       ├── sheets/read/route.ts          # Read Google Sheet
│       └── upload/youtube/route.ts       # Upload to YouTube
├── lib/
│   ├── auth.ts            # NextAuth config + token management
│   ├── crypto.ts          # AES-256-GCM encrypt/decrypt
│   ├── db.ts              # Prisma client
│   ├── google-sheets.ts   # Sheets API integration
│   ├── youtube.ts         # YouTube upload
│   └── video-download.ts  # Video/thumbnail downloader
└── components/
    ├── nav.tsx            # Top navigation bar
    ├── sheet-table.tsx    # Sheet data table
    └── upload-button.tsx  # Per-row upload control
```

## Security

- OAuth refresh tokens are **encrypted at rest** with AES-256-GCM before storage in the database
- The encryption key is stored as an environment variable, never committed to source
- All Google API calls happen server-side; tokens never reach the browser
- Sessions use HTTP-only, SameSite cookies
- Only the minimum required OAuth scopes are requested

## Tech Stack

- **Next.js 15** (App Router)
- **NextAuth.js v5** (Auth.js)
- **Prisma** + SQLite
- **Tailwind CSS** + shadcn/ui
- **googleapis** (Sheets API v4, YouTube Data API v3)
- **Docker** for containerized deployment
- **Dev Containers** for one-click development environment
