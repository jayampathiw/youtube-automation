# Service Layer Documentation

Detailed documentation for all services in `apps/api/src/services/` and `apps/api/src/lib/`.

## Table of Contents
- [SupabaseService](#supabaseservice)
- [KokoroTTSService](#kokorottsservice)
- [ReplicateService](#replicateservice)
- [YouTubeService](#youtubeservice)
- [FFmpegService](#ffmpegservice)
- [Music Library](#music-library)
- [Cache Utilities](#cache-utilities)

---

## SupabaseService

**File**: `apps/api/src/services/supabase.js`
**Status**: ✅ Fully Implemented

PostgreSQL database for persistence and caching.

### Methods

#### `saveVideo(videoData)`
Save video metadata (title, description, script, tags).

**Parameters**:
- `videoData` (object) - Video metadata
  - `title` (string) - Video title
  - `description` (string) - Video description
  - `script` (string) - Narration script
  - `tags` (array) - YouTube tags
  - `scriptSource` (string) - 'manual' | 'claude-code-conversation'

**Returns**: `Promise<object>` - Created video record

**Example**:
```javascript
const video = await supabase.saveVideo({
  title: 'Angular Signals: Complete Guide',
  description: 'Learn Angular Signals...',
  script: 'Welcome to NG Forge...',
  tags: ['angular', 'signals', 'typescript'],
  scriptSource: 'manual'
});
console.log(video.id); // UUID
```

#### `getCachedImage(prompt, model)`
Check if image already generated (avoid duplicate API calls).

**Parameters**:
- `prompt` (string) - Image generation prompt
- `model` (string) - 'flux-schnell' | 'flux-dev'

**Returns**: `Promise<string|null>` - Cached image URL or null

**Example**:
```javascript
const cached = await supabase.getCachedImage(
  'Angular logo on dark background',
  'flux-schnell'
);

if (cached) {
  console.log('Using cached image:', cached);
} else {
  // Generate new image
}
```

#### `cacheImage(prompt, imageUrl, model, cost)`
Store Replicate CDN URL (permanent storage).

**Parameters**:
- `prompt` (string) - Image generation prompt
- `imageUrl` (string) - Replicate CDN URL
- `model` (string) - 'flux-schnell' | 'flux-dev'
- `cost` (number) - Cost in USD (0.003 or 0.055)

**Returns**: `Promise<object>` - Cache record

**Example**:
```javascript
await supabase.cacheImage(
  'Angular logo on dark background',
  'https://replicate.delivery/...',
  'flux-schnell',
  0.003
);
```

#### `updateVideoStatus(videoId, status, youtubeId)`
Track video lifecycle (draft → processing → uploaded → published).

**Parameters**:
- `videoId` (string) - Video UUID
- `status` (string) - 'draft' | 'processing' | 'uploaded' | 'published'
- `youtubeId` (string, optional) - YouTube video ID

**Returns**: `Promise<object>` - Updated video record

#### `saveClaudeScript(topic, scriptContent, metadata)`
Store Claude Code-generated scripts with conversation context.

**Parameters**:
- `topic` (string) - Video topic
- `scriptContent` (string) - Full script text
- `metadata` (object) - Conversation ID, timestamps, etc.

**Returns**: `Promise<object>` - Script record

---

## KokoroTTSService

**File**: `apps/api/src/services/kokoro-tts.js`
**Status**: ✅ Fully Implemented
**License**: Apache 2.0 (Commercial-safe)

Text-to-speech using external Python environment.

### Configuration

- **Python environment**: `~/ai-tools/kokoro-tts/venv/`
- **Wrapper script**: `~/ai-tools/kokoro-tts/generate_voice.py`
- **Models**: Auto-downloaded (~200MB) on first run
- **Output format**: WAV files (24kHz, mono)
- **Caching**: Automatic via text MD5 hash

### Methods

#### `generateVoice(text, voice, speed)`
Single TTS generation (max 500 chars recommended).

**Parameters**:
- `text` (string) - Text to convert to speech
- `voice` (string, default: 'af_bella') - Voice name
- `speed` (number, default: 1.0) - Speech speed (0.5-2.0)

**Returns**: `Promise<string>` - Path to generated WAV file

**Example**:
```javascript
const tts = new KokoroTTSService();

const audioPath = await tts.generateVoice(
  'Angular dependency injection is a design pattern.',
  'af_bella',
  1.0
);

console.log('Audio saved:', audioPath);
// Output: output/audio/voice_abc123.wav
```

#### `generateLongVoice(text, voice, speed)`
Splits long text into chunks, generates separately.

**Parameters**: Same as `generateVoice()`

**Returns**: `Promise<string[]>` - Array of audio file paths

**Example**:
```javascript
const audioPaths = await tts.generateLongVoice(
  fullScriptText, // 2000+ characters
  'af_bella',
  1.0
);

console.log(`Generated ${audioPaths.length} chunks`);
// Merge with FFmpeg later
```

#### `getAvailableVoices()`
Returns voice names and descriptions.

**Returns**: `object` - Voice name → description mapping

### Recommended Voices

| Voice | Description | Best For |
|-------|-------------|----------|
| `af_bella` | Clear, youthful female | **Primary choice for technical content** |
| `af_sarah` | Warm, professional female | Alternative, softer tone |
| `am_adam` | Clear, authoritative male | Variety, executive summaries |
| `am_michael` | Deep, professional male | Deep dives, serious topics |

### Performance

| Hardware | Speed | Time for 10-min video |
|----------|-------|----------------------|
| CPU (i5/i7) | 10-20× real-time | 30-60 seconds |
| GPU (RTX 3060+) | 90-210× real-time | 3-6 seconds |
| Mac M1/M2 | 50-80× real-time | 6-12 seconds |

### Troubleshooting

**Error: "Module not found"**
```bash
# Verify Python path
cat .env | grep KOKORO_PYTHON_PATH

# Test manually
cd ~/ai-tools/kokoro-tts
source venv/bin/activate
python -c "import kokoro_onnx"
```

**Error: "Permission denied"**
```bash
# Fix permissions
chmod +x ~/ai-tools/kokoro-tts/generate_voice.py
```

---

## ReplicateService

**File**: `apps/api/src/services/replicate.js`
**Status**: ✅ Fully Implemented
**License**: Commercial (Replicate Pro plan)

AI image generation using Flux models (Black Forest Labs).

### Models

| Model | Speed | Cost | Use Case |
|-------|-------|------|----------|
| **Flux Schnell** | 2-3 sec | $0.003/image | B-roll images (5-7 per video) |
| **Flux Dev** | 10-15 sec | $0.055/image | High-quality thumbnails (1 per video) |

### Methods

#### `generateBulkImages(prompts[])`
Generate multiple B-roll images in parallel.

**Parameters**:
- `prompts` (array) - Array of image prompts

**Returns**: `Promise<string[]>` - Array of Replicate CDN URLs

**Example**:
```javascript
const replicate = new ReplicateService();

const brollPrompts = [
  'Angular CLI terminal with npm install command, dark theme',
  'Component tree diagram with parent-child relationships',
  'RxJS marble diagram animation, modern visualization'
];

const images = await replicate.generateBulkImages(brollPrompts);

console.log(`Generated ${images.length} images`);
// images[0] = 'https://replicate.delivery/...'
```

#### `generateThumbnail(prompt)`
Generate single high-quality thumbnail (16:9 PNG).

**Parameters**:
- `prompt` (string) - Thumbnail description

**Returns**: `Promise<string>` - Replicate CDN URL

**Example**:
```javascript
const thumbnailPrompt = 'Angular Signals bold text overlay, modern tech background, eye-catching, YouTube thumbnail style';

const thumbnail = await replicate.generateThumbnail(thumbnailPrompt);
```

### Prompt Engineering for Angular Content

**Good prompts** (specific, visual, brand-aligned):
```javascript
const goodPrompts = [
  'Angular logo on modern dark IDE background, professional, clean',
  'TypeScript code on screen with dependency injection diagram, tech aesthetic',
  'Abstract data flow visualization, modern UI, Angular red accent color',
  'Developer workspace with multiple monitors showing Angular application'
];
```

**Bad prompts** (too generic, text-heavy):
```javascript
const badPrompts = [
  'Angular', // Too vague
  'Code', // No specificity
  'Tutorial screenshot with text explaining dependency injection' // Text won't render
];
```

### Cost Optimization

**Always check Supabase cache first**:
```javascript
const cachedImage = await supabase.getCachedImage(prompt, 'flux-schnell');
if (cachedImage) {
  return cachedImage; // Free!
}

// Only generate if not cached
const [newUrl] = await replicate.generateBulkImages([prompt]);
await supabase.cacheImage(prompt, newUrl, 'flux-schnell', 0.003);
```

**Cost breakdown**:
- Use Flux Schnell for B-roll (10× cheaper than Flux Dev)
- Reuse images across videos when possible
- Track spending: `SELECT SUM(cost) FROM image_cache WHERE created_at >= NOW() - INTERVAL '30 days'`

---

## YouTubeService

**File**: `apps/api/src/services/youtube.js`
**Status**: 🚧 Placeholder (Needs Implementation)

Upload videos to YouTube using OAuth2.

### Setup (One-time)

1. Google Cloud Console → Enable YouTube Data API v3
2. Create OAuth 2.0 credentials (Desktop app)
3. Run `node src/setup-youtube-auth.js`
4. Authorize and copy `YOUTUBE_REFRESH_TOKEN` to `.env`

### Methods (To Be Implemented)

#### `uploadVideo(videoPath, metadata)`
Upload video (private/unlisted initially).

**TODO**: Implement using `youtube.videos.insert()`

#### `setThumbnail(videoId, thumbnailPath)`
Set custom thumbnail.

**TODO**: Implement using `youtube.thumbnails.set()`

#### `updateMetadata(videoId, updates)`
Update title/description/tags after upload.

**TODO**: Implement using `youtube.videos.update()`

#### `getVideoStats(videoId)`
Get video statistics (views, likes, comments).

**TODO**: Implement using `youtube.videos.list()`

### Metadata Optimization

```javascript
const metadata = {
  title: 'Angular Signals: Complete Guide for Senior Developers',
  description: `
Learn Angular Signals in production environments. Covers:
- Signal API fundamentals
- Computed signals and effects
- Migration from RxJS
- Performance optimization

🔗 Resources: [links]
📚 Chapters:
0:00 - Introduction
2:15 - Signal Basics
5:30 - Computed Signals
  `,
  tags: [
    'angular', 'angular signals', 'typescript', 'web development',
    'senior developer', 'angular tutorial', 'production angular'
  ],
  category: '27', // Education category
  privacyStatus: 'private' // Change to 'public' after review
};
```

### Rate Limits

- 10,000 quota units/day (free tier)
- Video upload: ~1600 units
- Thumbnail upload: ~50 units
- **~6 video uploads/day safely**

---

## FFmpegService

**File**: `apps/api/src/services/ffmpeg.js`
**Status**: 🚧 Placeholder (Needs Implementation)

Video optimization and compression.

### Methods (To Be Implemented)

#### `optimizeVideo(inputPath, outputPath)`
Compress video (H264, target <100MB).

**TODO**: Implement using `fluent-ffmpeg`

**Settings**:
```javascript
const ffmpegOptions = {
  codec: 'libx264',
  preset: 'medium', // fast, medium, slow
  crf: 23, // 18-28 (lower = higher quality)
  audioBitrate: '128k',
  audioCodec: 'aac',
  resolution: '1280x720',
  fps: 30
};
```

#### `mergeAudioFiles(audioPaths[], outputPath)`
Combine TTS chunks.

**TODO**: Implement concat demuxer

#### `extractThumbnail(videoPath, timestamp)`
Extract frame as thumbnail (alternative to Replicate).

**TODO**: Implement using `ffmpeg.screenshots()`

---

## Music Library

**File**: `apps/api/src/lib/music.js`
**Status**: 🚧 Placeholder (Needs Music Files)

Background music selection for videos.

### Categories

| Category | Description | Use Case |
|----------|-------------|----------|
| `upbeat` | Energetic, modern, tech-focused | Quick tips, feature showcases |
| `calm` | Ambient, focused, minimal distraction | In-depth tutorials, debugging |
| `dramatic` | Epic, cinematic, impactful | Product launches, announcements |

### Methods

#### `selectTrack(category, options)`
Select a background music track.

**Parameters**:
- `category` (string) - 'upbeat' | 'calm' | 'dramatic'
- `options` (object, optional) - Mood, duration filters

**Returns**: `Promise<string>` - Path to music file

**Example**:
```javascript
const music = require('./lib/music');

const track = await music.selectTrack('calm');
console.log('Selected:', track);
// Output: assets/music/calm/ambient-tech-01.mp3
```

#### `recommendCategory(topic)`
Get recommended music category for video topic.

**Example**:
```javascript
const category = music.recommendCategory('Angular Signals: Complete Guide');
console.log(category); // 'dramatic'
```

---

## Cache Utilities

**File**: `apps/api/src/lib/cache.js`
**Status**: 🚧 Placeholder (Basic Structure)

File-based and database-backed caching.

### Methods

#### `generateCacheKey(data)`
Generate MD5 hash from data.

#### `getCachedFile(cacheKey, subdir)`
Check if cached file exists.

#### `saveCachedFile(cacheKey, content, subdir, extension)`
Save file to cache.

#### `downloadAndCache(url, subdir)`
Download and cache remote file (e.g., Replicate image).

**TODO**: Implement file download using `fetch` or `axios`

#### `clearCache(subdir, olderThanDays)`
Clear cache directory.

**Example**:
```javascript
// Clear images older than 30 days
await cache.clearCache('images', 30);
```
