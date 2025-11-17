# Development Workflow

Complete workflow for creating YouTube videos from script to upload.

## Table of Contents
- [Phase 1: Script Generation](#phase-1-script-generation)
- [Phase 2: Asset Generation](#phase-2-asset-generation)
- [Phase 3: Video Rendering](#phase-3-video-rendering)
- [Phase 4: Upload to YouTube](#phase-4-upload-to-youtube)
- [Full Workflow Orchestration](#full-workflow-orchestration)

---

## Phase 1: Script Generation

### Option A: Manual Script Writing

1. Create file in `scripts/video-scripts/angular-signals.md`
2. Write script with sections: title, description, narration, image prompts

**Script Structure**:
```markdown
# Angular Signals: Complete Guide

## Metadata
- **Title**: Angular Signals: Complete Guide for Senior Developers
- **Description**: Learn Angular Signals in production environments...
- **Tags**: angular, signals, typescript, senior-developer
- **Duration**: 8-10 minutes

## Narration Script
Welcome to NG Forge. Today we're diving deep into Angular Signals...

[Full narration text - 800-1200 words for 8-10 minute video]

## Image Prompts
1. "Angular Signals logo on dark IDE background, modern tech aesthetic"
2. "TypeScript code showing signal declaration, clean syntax highlighting"
3. "Computed signals diagram with reactive dependencies, visual flow"
4. "Effect function execution timeline, animation style"
5. "Performance comparison chart, Angular Signals vs RxJS, modern UI"

## Thumbnail Prompt
"Angular Signals bold text overlay, modern tech background, eye-catching colors, YouTube style"
```

### Option B: Claude Code Conversation

1. Use Claude Code to generate script interactively
2. Save conversation output to `scripts/claude-conversations/`
3. Store in Supabase:

```javascript
await supabaseService.saveClaudeScript(
  'Angular Signals Tutorial',
  scriptContent,
  { conversationId: 'abc123', timestamp: Date.now() }
);
```

---

## Phase 2: Asset Generation

### 2.1 Generate Voice

```javascript
const tts = new KokoroTTSService();

const audioPath = await tts.generateVoice(
  narrationText,
  'af_bella',
  1.0
);

console.log('Audio saved:', audioPath);
// Output: output/audio/voice_abc123.wav
```

**For long scripts** (>500 characters):
```javascript
const audioPaths = await tts.generateLongVoice(
  narrationText,
  'af_bella',
  1.0
);

// Merge audio chunks with FFmpeg
const ffmpeg = new FFmpegService();
await ffmpeg.mergeAudioFiles(audioPaths, 'output/audio/narration_full.wav');
```

### 2.2 Generate Images

**Always check cache first** to avoid duplicate API calls:

```javascript
const replicate = new ReplicateService();
const supabase = new SupabaseService();

const cachedImages = [];

for (const prompt of imagePrompts) {
  // Check cache
  const cached = await supabase.getCachedImage(prompt, 'flux-schnell');

  if (cached) {
    console.log('✅ Using cached image');
    cachedImages.push(cached);
  } else {
    // Generate new
    console.log('🎨 Generating new image...');
    const [newUrl] = await replicate.generateBulkImages([prompt]);

    // Cache for future use
    await supabase.cacheImage(prompt, newUrl, 'flux-schnell', 0.003);
    cachedImages.push(newUrl);
  }
}

console.log(`Total images: ${cachedImages.length}`);
```

### 2.3 Generate Thumbnail

```javascript
const thumbnailPrompt = 'Angular Signals bold text overlay, modern tech background, eye-catching, YouTube style';

// Check cache
const thumbnailCached = await supabase.getCachedImage(thumbnailPrompt, 'flux-dev');

let thumbnail;
if (thumbnailCached) {
  thumbnail = thumbnailCached;
} else {
  thumbnail = await replicate.generateThumbnail(thumbnailPrompt);
  await supabase.cacheImage(thumbnailPrompt, thumbnail, 'flux-dev', 0.055);
}
```

### 2.4 Select Background Music

```javascript
const music = require('./lib/music');

// Auto-recommend based on title
const category = music.recommendCategory('Angular Signals: Complete Guide');
console.log(`Recommended category: ${category}`); // 'dramatic'

// Select track
const backgroundTrack = await music.selectTrack(category);
console.log(`Selected track: ${backgroundTrack}`);
// Output: assets/music/dramatic/epic-tech-01.mp3
```

---

## Phase 3: Video Rendering

### 3.1 Create Remotion Composition

**Remotion composition file**: `apps/video-generator/src/compositions/AngularTutorial.tsx`

```typescript
import { AbsoluteFill, Audio, Img, useCurrentFrame, useVideoConfig } from 'remotion';

export const AngularTutorial: React.FC<{
  script: string;
  audioPath: string;
  images: string[];
  title: string;
  backgroundMusic?: string;
}> = ({ script, audioPath, images, title, backgroundMusic }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: '#1A1625' }}> {/* Angular dark theme */}
      {/* Audio layers */}
      <Audio src={audioPath} volume={1.0} />
      {backgroundMusic && <Audio src={backgroundMusic} volume={0.2} />}

      {/* Title card (first 3 seconds) */}
      {frame < fps * 3 && (
        <div style={{
          fontSize: 60,
          color: '#DD0031', // Angular red
          fontWeight: 'bold',
          textAlign: 'center',
          padding: '20%'
        }}>
          {title}
        </div>
      )}

      {/* Image transitions (rest of video) */}
      {frame >= fps * 3 && (
        <Img
          src={images[Math.floor((frame - fps * 3) / (fps * 5))]} // 5s per image
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      )}
    </AbsoluteFill>
  );
};
```

### 3.2 Render Video (Programmatic)

```javascript
const { renderMedia } = require('@remotion/renderer');
const path = require('path');

const outputPath = 'output/raw/angular-signals.mp4';

await renderMedia({
  composition: 'AngularTutorial',
  serveUrl: path.join(__dirname, '../../video-generator/src/index.tsx'),
  codec: 'h264',
  outputLocation: outputPath,
  inputProps: {
    title: 'Angular Signals: Complete Guide',
    script: narrationText,
    audioPath,
    images: cachedImages,
    backgroundMusic: backgroundTrack,
    duration: 480 // 8 minutes
  },
  onProgress: ({ progress }) => {
    console.log(`Rendering: ${(progress * 100).toFixed(1)}%`);
  }
});

console.log(`✅ Video rendered: ${outputPath}`);
```

### 3.3 Optimize Video

```javascript
const ffmpeg = new FFmpegService();

const optimizedPath = 'output/optimized/angular-signals.mp4';

await ffmpeg.optimizeVideo(
  'output/raw/angular-signals.mp4',
  optimizedPath
);

console.log(`✅ Video optimized: ${optimizedPath}`);
// Reduces file size by 50-70% (target: <100MB)
```

---

## Phase 4: Upload to YouTube

### 4.1 Manual Upload (Recommended for Quality Review)

```javascript
const youtube = new YouTubeService();

const metadata = {
  title: 'Angular Signals: Complete Guide for Senior Developers',
  description: `
Learn Angular Signals in production environments. Covers:
- Signal API fundamentals
- Computed signals and effects
- Migration from RxJS
- Performance optimization

🔗 Resources:
- GitHub: https://github.com/...
- Docs: https://angular.dev/signals

📚 Chapters:
0:00 - Introduction
2:15 - Signal Basics
5:30 - Computed Signals
8:45 - Effects
10:30 - Performance Tips

#angular #signals #typescript #webdev
  `,
  tags: [
    'angular',
    'angular signals',
    'typescript',
    'web development',
    'senior developer',
    'angular tutorial',
    'production angular',
    'rxjs',
    'state management'
  ],
  category: '27', // Education
  privacyStatus: 'private' // Review before publishing
};

const result = await youtube.uploadVideo(
  'output/optimized/angular-signals.mp4',
  metadata
);

console.log(`Video uploaded: https://youtube.com/watch?v=${result.videoId}`);

// Set custom thumbnail
await youtube.setThumbnail(result.videoId, thumbnail);

console.log('✅ Thumbnail set');
```

### 4.2 Update Supabase

```javascript
await supabase.updateVideoStatus(
  videoId,
  'uploaded',
  result.youtubeId
);

console.log('✅ Database updated');
```

### 4.3 Automated Upload (Optional)

Set `AUTO_UPLOAD=true` in `.env` to skip manual review.

**⚠️ Warning**: Review first few videos manually before enabling auto-upload.

---

## Full Workflow Orchestration

**File**: `apps/api/src/workflows/createVideo.js`

This orchestrates all phases into a single command.

### Usage

```bash
node apps/api/src/workflows/createVideo.js scripts/video-scripts/angular-signals.md
```

### Workflow Code

```javascript
const { createVideo } = require('./workflows/createVideo');

async function createVideo(scriptPath) {
  try {
    console.log('🎬 Starting video creation workflow...\n');

    // Initialize services
    const supabase = new SupabaseService();
    const tts = new KokoroTTSService();
    const replicate = new ReplicateService();
    const ffmpeg = new FFmpegService();

    // 1. Load script
    console.log('📄 Loading script...');
    const script = await loadScript(scriptPath);

    // 2. Save to Supabase
    console.log('💾 Saving video metadata...');
    const video = await supabase.saveVideo({
      title: script.title,
      description: script.description,
      script: script.narration,
      tags: script.tags,
      script_source: 'manual'
    });

    // 3. Generate voice
    console.log('🎙️  Generating voice...');
    const audioPath = await tts.generateVoice(script.narration, 'af_bella', 1.0);

    // 4. Generate images (with caching)
    console.log('🎨 Generating images...');
    const images = [];
    for (const prompt of script.imagePrompts) {
      const cached = await supabase.getCachedImage(prompt);
      if (cached) {
        images.push(cached);
      } else {
        const [newUrl] = await replicate.generateBulkImages([prompt]);
        await supabase.cacheImage(prompt, newUrl, 'flux-schnell', 0.003);
        images.push(newUrl);
      }
    }

    // 5. Generate thumbnail
    console.log('🖼️  Generating thumbnail...');
    const thumbnail = await replicate.generateThumbnail(script.thumbnailPrompt);

    // 6. Select music
    const music = selectBackgroundMusic('calm');

    // 7. Render video
    console.log('🎬 Rendering video...');
    const rawPath = `output/raw/${video.id}.mp4`;
    await renderMedia({
      composition: 'AngularTutorial',
      outputLocation: rawPath,
      inputProps: { ...script, audioPath, images, music }
    });

    // 8. Optimize video
    console.log('⚙️  Optimizing video...');
    const optimizedPath = `output/optimized/${video.id}.mp4`;
    await ffmpeg.optimizeVideo(rawPath, optimizedPath);

    // 9. Upload to YouTube (if AUTO_UPLOAD=true)
    if (process.env.AUTO_UPLOAD === 'true') {
      console.log('📤 Uploading to YouTube...');
      const youtube = new YouTubeService();
      const result = await youtube.uploadVideo(optimizedPath, {
        title: script.title,
        description: script.description,
        tags: script.tags
      });
      await youtube.setThumbnail(result.videoId, thumbnail);
      await supabase.updateVideoStatus(video.id, 'uploaded', result.videoId);
      console.log(`✅ Video live: https://youtube.com/watch?v=${result.videoId}`);
    } else {
      console.log('✅ Video ready for manual upload:', optimizedPath);
    }

    return video;
  } catch (error) {
    console.error('❌ Video creation failed:', error);
    throw error;
  }
}
```

---

## Error Handling Patterns

### Retry with Exponential Backoff

```javascript
async function generateImageWithRetry(prompt, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const image = await replicate.generateBulkImages([prompt]);
      return image[0];
    } catch (error) {
      console.error(`Attempt ${attempt} failed:`, error.message);

      if (attempt === maxRetries) {
        throw error;
      }

      // Exponential backoff: 1s, 2s, 4s
      await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, attempt - 1)));
    }
  }
}
```

### Graceful Fallbacks

```javascript
// Try Replicate, fallback to cached, fallback to placeholder
let thumbnail;
try {
  thumbnail = await replicate.generateThumbnail(prompt);
} catch (error) {
  console.warn('⚠️  Replicate failed, checking cache...');
  thumbnail = await supabase.getCachedImage(prompt, 'flux-dev');

  if (!thumbnail) {
    console.warn('⚠️  Using placeholder thumbnail');
    thumbnail = 'assets/branding/default-thumbnail.png';
  }
}
```

---

## Development Phases

### Phase 1: MVP (Weeks 1-2)
- ✅ Setup environment and dependencies
- ✅ Test all services
- Create first Remotion composition
- Generate 1-2 test videos manually
- Manual quality review and upload

### Phase 2: Semi-Automation (Weeks 3-4)
- Build workflow orchestrator (`createVideo.js`)
- Implement caching logic
- Add music library
- Generate 5-10 videos with scripts from Claude Code

### Phase 3: Full Automation (Weeks 5-6)
- Enable `AUTO_UPLOAD=true`
- Add error handling and retries
- Implement cost tracking
- Generate 20+ videos per week

### Phase 4: Optimization (Weeks 7+)
- Refine voice pacing and style
- A/B test thumbnail styles
- Optimize image prompts for relevance
- Add analytics tracking

---

## Best Practices

### 1. Always Cache
- Check Supabase cache before generating images
- Use voice caching (automatic in Kokoro TTS)
- Download and cache Replicate images locally for faster access

### 2. Test Incrementally
- Test each service individually before full workflow
- Start with short scripts (1-2 minutes) before longer videos
- Manual review first few videos before auto-upload

### 3. Monitor Costs
```sql
-- Check monthly Replicate spending
SELECT
  SUM(cost) as total_cost,
  COUNT(*) as total_images,
  model
FROM image_cache
WHERE created_at >= NOW() - INTERVAL '30 days'
GROUP BY model;
```

### 4. Backup Everything
- Backup `.env` file securely (1Password, etc.)
- Store raw videos for at least 30 days
- Export Supabase database weekly

### 5. Optimize for SEO
- Use keyword-rich titles (but natural)
- Structure descriptions with chapters and links
- Mix broad and long-tail tags
- Upload during optimal times (evenings, weekends)
