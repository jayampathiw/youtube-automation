# YouTube Automation - Angular Tutorials

Complete setup for automated YouTube video creation with Remotion, Kokoro TTS, and commercial-safe tools.

## 🎯 Tech Stack

- **Video Creation**: Remotion (React-based programmatic video)
- **Voice**: Kokoro TTS (Apache 2.0 - Commercial-safe, local)
- **Transcription**: Whisper (Local, free)
- **Images**: Replicate Flux (API-based)
- **Database**: Supabase (PostgreSQL)
- **Upload**: YouTube Data API

## 📁 Project Structure

```
youtube-automation/
├── apps/
│   ├── video-generator/    # Remotion video compositions
│   └── api/                 # Backend services
├── packages/
│   └── shared/              # Shared types and utilities
├── assets/
│   ├── music/               # Background music
│   ├── fonts/               # Custom fonts
│   └── branding/            # Logos, etc.
├── output/                  # Generated videos
├── cache/                   # Image/audio cache
└── scripts/                 # Video scripts from Claude Code

```

## 🚀 Setup Complete!

### ✅ Completed Phases

1. ✅ Core tools installed (Node.js, Python, FFmpeg, Whisper, PNPM)
2. ✅ Kokoro TTS setup with Python virtual environment
3. ✅ Project structure created
4. ✅ Video generator dependencies installed (Remotion, React)
5. ✅ API backend dependencies installed (Replicate, Supabase, etc.)
6. ✅ Environment configuration files created
7. ✅ Core service files created (Supabase, Kokoro TTS, Replicate)
8. ✅ YouTube OAuth setup script created
9. ✅ Test services script created

### ⚠️ Manual Steps Required

You need to complete these steps manually:

#### 1. Set up Supabase Database

1. Go to https://supabase.com
2. Create new project: "youtube-automation"
3. Copy the SQL schema from the setup document and run it in SQL Editor
4. Get your connection details from Settings → API
5. Update `.env` with your Supabase credentials

#### 2. Get API Keys

**Replicate (Required):**
1. Go to https://replicate.com
2. Sign up and get your API token
3. Add to `.env`: `REPLICATE_API_TOKEN=r8_...`

**YouTube (Required):**
1. Go to https://console.cloud.google.com
2. Create project and enable YouTube Data API v3
3. Create OAuth 2.0 credentials
4. Add CLIENT_ID and CLIENT_SECRET to `.env`
5. Run: `cd apps/api && node src/setup-youtube-auth.js`
6. Follow the OAuth flow and add REFRESH_TOKEN to `.env`

**Unsplash (Optional):**
1. Go to https://unsplash.com/developers
2. Register application
3. Add access key to `.env`

## 🧪 Testing

Once you've completed the manual steps, test all services:

```bash
cd apps/api
npm run test
```

This will test:
- ✅ Supabase database connection
- ✅ Kokoro TTS voice generation
- ✅ Replicate image generation

## 📝 Environment Variables

Update `/youtube-automation/.env` with your credentials:

```env
# Supabase
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_KEY=eyJ...

# Replicate
REPLICATE_API_TOKEN=r8_...

# YouTube
YOUTUBE_CLIENT_ID=...
YOUTUBE_CLIENT_SECRET=...
YOUTUBE_REFRESH_TOKEN=...

# Kokoro TTS (already configured)
KOKORO_PYTHON_PATH=/home/jayam/ai-tools/kokoro-tts/venv/bin/python
KOKORO_SCRIPT_PATH=/home/jayam/ai-tools/kokoro-tts/generate_voice.py
```

## 🔧 Available Commands

```bash
# Root
pnpm dev          # Run all services in parallel
pnpm build        # Build all packages
pnpm test:services # Test all services

# Video Generator
cd apps/video-generator
pnpm dev          # Open Remotion Studio

# API
cd apps/api
pnpm dev          # Start API server with hot reload
pnpm build        # Compile TypeScript
pnpm test         # Test services
```

## 📦 Kokoro TTS

Location: `~/ai-tools/kokoro-tts/`

Test voice generation:
```bash
cd ~/ai-tools/kokoro-tts
source venv/bin/activate
python test_kokoro.py
```

Available voices:
- `af_bella` - Clear, youthful female (Best for tutorials)
- `af_sarah` - Warm, professional female
- `am_adam` - Clear, authoritative male
- `am_michael` - Deep, professional male

## 🎬 Next Steps

1. Complete manual setup steps above
2. Run service tests to verify everything works
3. Create your first Remotion video composition
4. Build the workflow orchestrator
5. Add music library
6. Generate your first video!

## 📖 Documentation

- Setup guide in original document
- Supabase schema included
- Service files fully documented
- Example test scripts provided

## 💰 Cost Estimate

- Supabase: $0-25/month
- Replicate: $1.50-3/month (500 images)
- Kokoro TTS: $0 (self-hosted)
- Whisper: $0 (local)
- YouTube: $0 (free API)

**Total: $1.50-28/month**

---

**Setup Status**: ✅ Complete (awaiting manual API setup)

**Location**: `/home/jayam/projects/work/youtube-automation/`
