# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**NG Forge YouTube Channel**: YouTube automation system for creating Angular tutorial videos targeting senior-level developers. Focus areas: Production Angular patterns (35%), RxJS mastery (30%), Angular Signals (20%), Enterprise architecture (10%), Live debugging (5%).

**Tech Stack**: Remotion (React-based video), Kokoro TTS (Apache 2.0 - commercial-safe narration), Replicate Flux (AI-generated images), Supabase (PostgreSQL persistence), YouTube Data API v3 (uploads). All tools are commercial-safe and designed for monetized content.

**Cost Target**: $1.50-28/month for 100 videos/month (self-hosted TTS, minimal API costs)

## Critical License Warning

⚠️ **DO NOT USE THESE (Non-commercial licenses)**:
- Coqui XTTS v2 (CPML License - Non-commercial only)
- Bark (Non-commercial license)
- TortoiseTTS (Non-commercial license)

✅ **USE THESE (Commercial-safe)**:
- Kokoro TTS (Apache 2.0 - Fully commercial)
- Replicate Flux (Commercial license)
- All services in this project are pre-vetted for monetization

## Monorepo Structure

This is a **PNPM workspace** with two main applications:

```
youtube-automation/
├── apps/
│   ├── video-generator/    # Remotion video compositions (React + TypeScript)
│   │   ├── src/
│   │   │   ├── compositions/     # Video templates
│   │   │   ├── assets/           # Fonts, static images
│   │   │   └── Root.tsx          # Remotion root component
│   │   ├── package.json
│   │   └── remotion.config.ts
│   └── api/                      # Backend services (Node.js)
│       ├── src/
│       │   ├── services/         # Core service layer
│       │   │   ├── supabase.js (✅ Implemented)
│       │   │   ├── kokoro-tts.js (✅ Implemented)
│       │   │   ├── replicate.js (✅ Implemented)
│       │   │   ├── youtube.js (🚧 Placeholder)
│       │   │   └── ffmpeg.js (🚧 Placeholder)
│       │   ├── lib/              # Utilities
│       │   │   ├── music.js (🚧 Placeholder)
│       │   │   └── cache.js (🚧 Placeholder)
│       │   ├── workflows/        # Video generation orchestration
│       │   │   └── createVideo.js (🚧 Placeholder)
│       │   ├── setup-youtube-auth.js (✅ Implemented)
│       │   └── test-services.js (✅ Implemented)
│       ├── package.json
│       └── tsconfig.json
├── packages/                # (Future) Shared utilities/types
├── assets/
│   ├── music/               # Royalty-free background music
│   ├── fonts/               # Custom fonts for video text
│   └── branding/            # NG Forge logo, channel art
├── output/
│   ├── raw/                 # Unoptimized rendered videos
│   ├── optimized/           # FFmpeg-compressed videos
│   ├── thumbnails/          # Generated thumbnails
│   └── audio/               # Kokoro TTS generated audio
├── cache/
│   ├── images/              # Downloaded Replicate images
│   └── audio/               # Cached TTS audio
├── scripts/
│   ├── video-scripts/       # Manual/Claude-generated scripts
│   └── claude-conversations/ # Saved Claude Code conversations
└── docs/                    # 📚 Detailed documentation (see below)
    ├── SERVICES.md          # Service layer API reference
    ├── WORKFLOW.md          # Development workflow guide
    ├── TROUBLESHOOTING.md   # Debugging and solutions
    └── CONTENT_STRATEGY.md  # NG Forge channel strategy
```

## Implementation Status

### ✅ Completed (Ready to Use)
- **Core project structure** - PNPM workspace configured
- **Service layer (Core)** - Supabase, Kokoro TTS, Replicate services implemented and tested
- **Environment configuration** - `.env.example` with all required variables
- **Service testing** - `test-services.js` verifies all integrations
- **Remotion configuration** - Video codec, quality settings configured
- **Database schema** - SQL schema documented in `SETUP_SUMMARY.md`
- **YouTube OAuth setup** - `setup-youtube-auth.js` for token generation

### 🚧 In Progress (Placeholder/Partial Implementation)
- **YouTube upload service** - `youtube.js` created with method stubs (needs implementation)
- **FFmpeg service** - `ffmpeg.js` created with optimization/merging stubs
- **Music library** - `music.js` created with selection logic (needs music files)
- **Cache utilities** - `cache.js` created with file caching stubs
- **Video workflow** - `createVideo.js` orchestrator created (needs Remotion integration)

### 📋 Planned (Not Started)
- **Remotion compositions** - Video templates in `video-generator/src/compositions/`
- **Shared utilities** - `packages/` for cross-app code
- **Background music library** - Royalty-free tracks in `assets/music/`
- **Analytics integration** - YouTube view/engagement tracking
- **Batch processing** - Queue system for multiple videos
- **Web interface** - Script upload and video management UI

**Note**: Services marked as "In Progress" have placeholder code with TODO comments. They can be implemented as needed. Core services (Supabase, Kokoro TTS, Replicate) are fully functional and tested.

## Key Commands

### Root Level
```bash
pnpm install          # Install all dependencies (run first)
pnpm dev              # Run all services in parallel
pnpm build            # Build all packages
pnpm test:services    # Test Supabase, Kokoro TTS, and Replicate
pnpm generate:video   # Generate a video (apps/api/dist/workflows/createVideo.js)
```

### Video Generator (apps/video-generator)
```bash
cd apps/video-generator
pnpm install          # Install Remotion and dependencies
pnpm dev              # Opens Remotion Studio on http://localhost:3000
pnpm build            # Compile TypeScript
remotion render       # Render video composition (CLI)
```

### API Backend (apps/api)
```bash
cd apps/api
pnpm install          # Install backend dependencies
pnpm dev              # Start API server with hot reload (tsx watch)
pnpm build            # Compile TypeScript to dist/
pnpm test             # Test all services (Supabase, TTS, Images)
node src/setup-youtube-auth.js  # One-time OAuth setup for YouTube
```

## Architecture Overview

### Service Layer (apps/api/src/services/)

All services are **JavaScript classes** with async methods. Always use try-catch for error handling.

**Core Services** (✅ Fully Implemented):
- **SupabaseService** (`supabase.js`) - Database persistence and caching
- **KokoroTTSService** (`kokoro-tts.js`) - Apache 2.0 licensed text-to-speech
- **ReplicateService** (`replicate.js`) - AI image generation (Flux models)

**Placeholder Services** (🚧 Needs Implementation):
- **YouTubeService** (`youtube.js`) - Video upload and metadata management
- **FFmpegService** (`ffmpeg.js`) - Video optimization and audio merging

**Utilities** (🚧 Needs Implementation):
- **Music Library** (`lib/music.js`) - Background music selection
- **Cache Utilities** (`lib/cache.js`) - File-based caching

**📚 See [docs/SERVICES.md](docs/SERVICES.md) for detailed API reference and code examples.**

### Database Schema (Supabase)

Key tables:
- `videos` - Video metadata, scripts, YouTube IDs, status tracking
- `image_cache` - Prompt-to-URL mapping (avoid regenerating same images)
- `voice_cache` - Text hash to audio URL (TTS caching)
- `upload_history` - YouTube upload tracking with view/like counts
- `claude_scripts` - Store scripts generated by Claude Code

**Full schema**: See `SETUP_SUMMARY.md` for SQL commands.

### Video Creation with Remotion

Remotion uses **React components** to define video compositions:

- **Config**: `apps/video-generator/remotion.config.ts` (h264 codec, JPEG frames, overwrite enabled)
- **Compositions**: `apps/video-generator/src/compositions/` (to be created)
- **Rendering**: Programmatic via `@remotion/renderer` or CLI via `remotion render`

**📚 See [docs/WORKFLOW.md](docs/WORKFLOW.md) for complete video creation workflow.**

## Environment Setup

**Critical**: `.env` file must be configured before running any services.

### Required Environment Variables

```env
# Supabase (Database)
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbG...
SUPABASE_SERVICE_KEY=eyJhbG...  # Secret - server-side only

# Replicate (Image Generation)
REPLICATE_API_TOKEN=r8_your_token_here

# YouTube (Upload)
YOUTUBE_CLIENT_ID=xxxxx.apps.googleusercontent.com
YOUTUBE_CLIENT_SECRET=xxxxx
YOUTUBE_REFRESH_TOKEN=xxxxx  # Get via setup-youtube-auth.js

# Kokoro TTS (Voice Generation)
KOKORO_PYTHON_PATH=/home/youruser/ai-tools/kokoro-tts/venv/bin/python
KOKORO_SCRIPT_PATH=/home/youruser/ai-tools/kokoro-tts/generate_voice.py
KOKORO_DEFAULT_VOICE=af_bella
KOKORO_SPEED=1.0

# Local Paths
MUSIC_DIR=./assets/music
OUTPUT_DIR=./output
CACHE_DIR=./cache
SCRIPTS_DIR=./scripts/video-scripts

# Settings
AUTO_UPLOAD=false  # Set to true for full automation
VIDEO_QUALITY=medium
DEFAULT_RESOLUTION=1280x720
```

### Verification

Run `pnpm test:services` to verify all integrations:
- ✅ Supabase connection and table access
- ✅ Kokoro TTS voice generation (10-second test)
- ✅ Replicate image generation (single test image)

**📚 See [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) if tests fail.**

## External Dependencies

### Kokoro TTS (Self-Hosted Python)

**Location**: `~/ai-tools/kokoro-tts/`
**License**: Apache 2.0 (Commercial-safe)
**Setup**: See `SETUP_SUMMARY.md` for installation instructions

**Test installation**:
```bash
cd ~/ai-tools/kokoro-tts
source venv/bin/activate
python -c "from kokoro_onnx import Kokoro; print('Kokoro TTS ready!')"
```

### YouTube OAuth Flow

**One-time setup**:
1. Google Cloud Console → Enable YouTube Data API v3
2. Create OAuth 2.0 credentials (Desktop app)
3. Run `node apps/api/src/setup-youtube-auth.js`
4. Authorize in browser and copy `YOUTUBE_REFRESH_TOKEN` to `.env`

**Rate Limits**: 10,000 quota units/day (free tier) = ~6 video uploads/day

## Quick Start Guide

### First Time Setup

1. **Clone and install**:
   ```bash
   cd youtube-automation
   cp .env.example .env
   # Edit .env with your credentials
   pnpm install
   ```

2. **Test services**:
   ```bash
   pnpm test:services
   ```

3. **Create a test script**:
   ```bash
   # Create scripts/video-scripts/test.md
   # Follow script structure in docs/WORKFLOW.md
   ```

4. **Generate test video** (when workflow is implemented):
   ```bash
   pnpm generate:video scripts/video-scripts/test.md
   ```

**📚 See [docs/WORKFLOW.md](docs/WORKFLOW.md) for detailed development workflow.**

## Technology Constraints

- **Package Manager**: PNPM only (workspace configured, no npm/yarn)
- **Node.js**: v18+ (for ES2022 features)
- **Python**: 3.8+ (for Kokoro TTS)
- **FFmpeg**: Latest stable
- **Video Format**: H264 codec, 1280x720, 30fps (configurable in .env)
- **TypeScript**: Strict mode enabled for type safety

**Note**: Services are currently CommonJS (`.js`) for rapid prototyping. They can be migrated to TypeScript (`.ts`) later. The video-generator app uses TypeScript from the start.

## Testing

### Manual Testing Checklist

Before deploying:
- [ ] Run `pnpm test:services` (all green)
- [ ] Generate test video with sample script
- [ ] Verify voice quality (clarity, pacing)
- [ ] Check image relevance (match script topics)
- [ ] Validate thumbnail eye-catchiness
- [ ] Test YouTube upload (private video)
- [ ] Review Supabase data (correct metadata)
- [ ] Confirm FFmpeg optimization (<100MB file size)

**📚 See [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) for debugging common issues.**

## Cost Optimization

### Current Costs (per 100 videos/month)

```javascript
const monthlyCosts = {
  kokoro: 0,              // Self-hosted
  replicate: 1.50,        // 500 images @ $0.003 + 100 thumbnails @ $0.055
  supabase: 0,            // Free tier (upgrade to $25 if needed)
  youtube: 0,             // Free API
  total: '$1.50-26.50'
};
```

### Optimization Strategies

1. **Aggressive caching** - Always check Supabase before generating images
2. **Reuse generic images** - Angular logo, TypeScript syntax examples
3. **Batch processing** - Generate multiple videos at once
4. **Monitor spending** - Set Replicate billing alerts at $5, $10, $20

**Track costs**:
```sql
SELECT SUM(cost) FROM image_cache WHERE created_at >= NOW() - INTERVAL '30 days';
```

## Documentation Index

This CLAUDE.md provides high-level overview. Detailed documentation is split into separate files:

- **[docs/SERVICES.md](docs/SERVICES.md)** - Complete service layer API reference with code examples
- **[docs/WORKFLOW.md](docs/WORKFLOW.md)** - Full video creation workflow from script to upload
- **[docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md)** - Debugging guide for common issues
- **[docs/CONTENT_STRATEGY.md](docs/CONTENT_STRATEGY.md)** - NG Forge channel strategy and SEO optimization

**Additional resources**:
- `README.md` - Project setup and overview
- `SETUP_SUMMARY.md` - Detailed setup guide with SQL schema
- `REPLICATE_SETUP.md` - Replicate API setup and best practices
- `.env.example` - Environment variable template

## Quick Reference

### Service Initialization
```javascript
require('dotenv').config();
const { SupabaseService } = require('./services/supabase');
const { KokoroTTSService } = require('./services/kokoro-tts');
const { ReplicateService } = require('./services/replicate');

const supabase = new SupabaseService();
const tts = new KokoroTTSService();
const replicate = new ReplicateService();
```

### Caching Pattern
```javascript
// Always check cache before generating
const cached = await supabase.getCachedImage(prompt, 'flux-schnell');
if (cached) return cached;

// Generate new if not cached
const [newUrl] = await replicate.generateBulkImages([prompt]);
await supabase.cacheImage(prompt, newUrl, 'flux-schnell', 0.003);
```

### Recommended Voices (Kokoro TTS)
- `af_bella` - **Primary choice**: Clear, youthful female (best for technical content)
- `af_sarah` - Warm, professional female (alternative)
- `am_adam` - Clear, authoritative male (variety)
- `am_michael` - Deep, professional male (executive summaries)

---

**Last Updated**: November 2024
**Project Status**: Initial Development Phase
**Maintainer**: NG Forge Team
