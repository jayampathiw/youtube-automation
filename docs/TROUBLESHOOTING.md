# Troubleshooting Guide

Common issues and solutions for the YouTube automation system.

## Table of Contents
- [Kokoro TTS Issues](#kokoro-tts-issues)
- [Replicate API Issues](#replicate-api-issues)
- [YouTube OAuth Issues](#youtube-oauth-issues)
- [Supabase Database Issues](#supabase-database-issues)
- [FFmpeg Issues](#ffmpeg-issues)
- [Remotion Issues](#remotion-issues)
- [Debugging Commands](#debugging-commands)

---

## Kokoro TTS Issues

### Error: "Module not found: kokoro_onnx"

**Cause**: Python virtual environment not activated or kokoro-onnx not installed

**Solution**:
```bash
cd ~/ai-tools/kokoro-tts
source venv/bin/activate  # or venv\Scripts\activate on Windows

# Verify installation
python -c "import kokoro_onnx; print('Kokoro TTS ready!')"

# If not installed
pip install kokoro-onnx soundfile numpy
```

### Error: "Permission denied: generate_voice.py"

**Cause**: Script not executable

**Solution**:
```bash
chmod +x ~/ai-tools/kokoro-tts/generate_voice.py

# Or update .env to use python explicitly
KOKORO_SCRIPT_PATH=/home/user/ai-tools/kokoro-tts/generate_voice.py
```

### Error: "KOKORO_PYTHON_PATH not found"

**Cause**: Incorrect path in `.env`

**Solution**:
```bash
# Find correct Python path
cd ~/ai-tools/kokoro-tts
source venv/bin/activate
which python  # Copy this path

# Update .env
KOKORO_PYTHON_PATH=/home/user/ai-tools/kokoro-tts/venv/bin/python
```

### Error: "Audio generation failed: CUDA out of memory"

**Cause**: GPU memory exhausted (if using CUDA)

**Solution**:
```bash
# Use CPU instead
pip uninstall kokoro-onnx
pip install kokoro-onnx  # CPU version

# Or reduce batch size in script
# Edit generate_voice.py to process smaller chunks
```

### Voice sounds robotic or choppy

**Cause**: Speed too fast or text has unusual characters

**Solution**:
```javascript
// Reduce speed
await tts.generateVoice(text, 'af_bella', 0.9); // Slower

// Clean text before generation
const cleanText = text
  .replace(/[^\w\s.,!?]/g, '') // Remove special chars
  .replace(/\s+/g, ' ') // Normalize whitespace
  .trim();

await tts.generateVoice(cleanText, 'af_bella', 1.0);
```

---

## Replicate API Issues

### Error: "Invalid API token"

**Cause**: Token missing or incorrect in `.env`

**Solution**:
```bash
# Check .env file
cat .env | grep REPLICATE_API_TOKEN

# Verify token format (should start with r8_)
# REPLICATE_API_TOKEN=r8_your_token_here

# Test API manually
curl -X POST https://api.replicate.com/v1/predictions \
  -H "Authorization: Token $REPLICATE_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"version":"flux-schnell", "input":{"prompt":"test"}}'
```

### Error: "Rate limit exceeded"

**Cause**: Too many requests in short time

**Limits**:
- Free tier: 50 requests/minute
- Paid tier: 500 requests/minute

**Solution**:
```javascript
// Add delay between bulk generations
const pLimit = require('p-limit');
const limit = pLimit(5); // Max 5 concurrent requests

const promises = prompts.map(prompt =>
  limit(() => replicate.generateBulkImages([prompt]))
);

const results = await Promise.all(promises);
```

### Error: "Insufficient credits"

**Cause**: No payment method or balance exhausted

**Solution**:
1. Go to https://replicate.com/account/billing
2. Add payment method
3. Your account will auto-charge as needed
4. Set budget alerts at $5, $10, $20

### Generated images don't match prompt

**Cause**: Prompt too vague or conflicting keywords

**Solution**:
```javascript
// Bad prompt
const bad = 'Angular code screenshot';

// Good prompt (specific, descriptive)
const good = 'Angular TypeScript code snippet on dark IDE background, showing dependency injection, modern professional style, clean syntax highlighting';

// For technical diagrams
const diagram = 'Flow chart showing Angular component lifecycle, colorful arrows, modern UI design, educational style, white background';
```

### Image generation takes too long

**Cause**: Using Flux Dev instead of Flux Schnell

**Solution**:
```javascript
// For B-roll images, use Flux Schnell (2-3 seconds)
await replicate.generateBulkImages(prompts); // ✅ Fast

// Only use Flux Dev for thumbnails (10-15 seconds)
await replicate.generateThumbnail(prompt); // Slower but higher quality
```

---

## YouTube OAuth Issues

### Error: "invalid_grant"

**Cause**: Refresh token expired or revoked

**Solution**:
```bash
# Re-run OAuth setup
cd apps/api
node src/setup-youtube-auth.js

# Follow browser flow
# Copy new YOUTUBE_REFRESH_TOKEN to .env
```

### Error: "The request cannot be completed because you have exceeded your quota"

**Cause**: Daily quota limit exceeded (10,000 units/day)

**Quota costs**:
- Video upload: ~1600 units
- Thumbnail upload: ~50 units
- **~6 uploads/day safely**

**Solution**:
1. Wait until quota resets (midnight Pacific Time)
2. Request quota increase: https://console.cloud.google.com/apis/api/youtube.googleapis.com/quotas
3. Use multiple Google Cloud projects (not recommended)

### Error: "Access denied: Insufficient permissions"

**Cause**: OAuth scopes not granted

**Solution**:
```javascript
// In setup-youtube-auth.js, verify scopes include:
const scopes = [
  'https://www.googleapis.com/auth/youtube.upload',
  'https://www.googleapis.com/auth/youtube',
  'https://www.googleapis.com/auth/youtube.force-ssl'
];

// Re-run setup with correct scopes
```

### Upload succeeds but video is "Rejected" on YouTube

**Cause**: Content policy violation or duplicate content

**Solution**:
1. Check YouTube Studio → Videos → Status
2. Read rejection reason (usually duplicate or misleading)
3. Ensure videos are unique (use AI-generated images, not stock)
4. Add original commentary/editing

---

## Supabase Database Issues

### Error: "Permission denied for table videos"

**Cause**: Using ANON_KEY instead of SERVICE_KEY in backend

**Solution**:
```javascript
// ❌ Wrong (client-side key)
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY  // Don't use in backend!
);

// ✅ Correct (server-side key)
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY  // Full access
);
```

### Error: "Relation 'videos' does not exist"

**Cause**: Database schema not created

**Solution**:
1. Go to Supabase Dashboard → SQL Editor
2. Run the SQL schema from `SETUP_SUMMARY.md`
3. Verify tables created: `videos`, `image_cache`, `voice_cache`, etc.

### Error: "Row Level Security policy violation"

**Cause**: RLS enabled but no policies allow access

**Solution**:
```sql
-- Check RLS status
SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';

-- If using SERVICE_KEY, bypass RLS with policies
CREATE POLICY "Enable all for service role" ON videos FOR ALL USING (true);
CREATE POLICY "Enable all for service role" ON image_cache FOR ALL USING (true);
-- Repeat for all tables
```

### Slow query performance

**Cause**: Missing indexes

**Solution**:
```sql
-- Add indexes for common queries
CREATE INDEX idx_videos_status ON videos(status);
CREATE INDEX idx_videos_created_at ON videos(created_at DESC);
CREATE INDEX idx_image_cache_prompt ON image_cache(prompt);
CREATE INDEX idx_voice_cache_hash ON voice_cache(text_hash);

-- Analyze query performance
EXPLAIN ANALYZE SELECT * FROM videos WHERE status = 'uploaded';
```

---

## FFmpeg Issues

### Error: "ffmpeg: command not found"

**Cause**: FFmpeg not installed or not in PATH

**Solution**:
```bash
# Check installation
ffmpeg -version

# If not installed:
# Ubuntu/Debian
sudo apt update && sudo apt install ffmpeg

# macOS
brew install ffmpeg

# Windows
# Download from https://ffmpeg.org/download.html
```

### Error: "Cannot find module 'ffmpeg-static'"

**Cause**: npm package not installed

**Solution**:
```bash
cd apps/api
pnpm install ffmpeg-static fluent-ffmpeg
pnpm install -D @types/fluent-ffmpeg  # TypeScript types
```

### Video optimization crashes with "out of memory"

**Cause**: Node.js memory limit exceeded (large video files)

**Solution**:
```bash
# Increase Node.js memory
NODE_OPTIONS=--max-old-space-size=4096 node src/workflows/createVideo.js

# Or use faster preset
await ffmpeg.optimizeVideo(inputPath, outputPath, {
  preset: 'fast'  // Instead of 'medium'
});
```

### Output video has no audio

**Cause**: Audio codec mismatch or audio stream not copied

**Solution**:
```javascript
// Ensure audio codec is set
await ffmpeg.optimizeVideo(inputPath, outputPath, {
  audioCodec: 'aac',
  audioBitrate: '128k'
});

// Verify audio in input file
ffmpeg -i input.mp4  // Check for audio stream in output
```

---

## Remotion Issues

### Error: "Composition 'AngularTutorial' not found"

**Cause**: Composition ID mismatch or not registered

**Solution**:
```typescript
// In apps/video-generator/src/Root.tsx
import { Composition } from 'remotion';
import { AngularTutorial } from './compositions/AngularTutorial';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="AngularTutorial"  // Must match renderMedia() composition name
      component={AngularTutorial}
      durationInFrames={3600}
      fps={30}
      width={1280}
      height={720}
    />
  );
};
```

### Error: "Cannot resolve module 'remotion'"

**Cause**: Dependencies not installed in video-generator

**Solution**:
```bash
cd apps/video-generator
pnpm install

# Verify installation
pnpm list @remotion/cli @remotion/renderer react react-dom
```

### Rendering is extremely slow

**Cause**: Default settings not optimized

**Solution**:
```typescript
// In remotion.config.ts
import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg'); // Instead of png
Config.setConcurrency(4); // Use multiple cores
Config.setCodec('h264'); // Fast codec
```

```javascript
// In renderMedia() call
await renderMedia({
  composition: 'AngularTutorial',
  outputLocation: outputPath,
  concurrency: 4, // Parallel rendering
  // ...other options
});
```

### Remotion Studio won't open (localhost:3000)

**Cause**: Port already in use or dev server crashed

**Solution**:
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9  # macOS/Linux
netstat -ano | findstr :3000   # Windows (then taskkill /PID <pid>)

# Restart Remotion Studio
cd apps/video-generator
pnpm dev
```

---

## Debugging Commands

### Test Supabase Connection

```bash
node -e "
const {SupabaseService} = require('./apps/api/src/services/supabase');
new SupabaseService().saveVideo({title: 'Test Video'})
  .then(v => console.log('✅ Supabase working:', v.id))
  .catch(e => console.error('❌ Supabase error:', e.message));
"
```

### Test Kokoro TTS Manually

```bash
cd ~/ai-tools/kokoro-tts
source venv/bin/activate
python generate_voice.py "Test audio" "test.wav" "af_bella" "1.0"
```

### Test Replicate API

```bash
curl -X POST https://api.replicate.com/v1/predictions \
  -H "Authorization: Token $REPLICATE_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "version": "black-forest-labs/flux-schnell",
    "input": {"prompt": "test image"}
  }'
```

### Check FFmpeg Installation

```bash
ffmpeg -version
which ffmpeg
ffmpeg -codecs | grep h264  # Verify H264 support
```

### Verify YouTube API Quota

1. Go to: https://console.cloud.google.com/apis/api/youtube.googleapis.com/quotas
2. Check current usage and limits
3. Set up quota alerts

### Monitor Replicate Costs

```sql
-- In Supabase SQL Editor
SELECT
  DATE(created_at) as date,
  model,
  COUNT(*) as images,
  SUM(cost) as total_cost
FROM image_cache
WHERE created_at >= NOW() - INTERVAL '30 days'
GROUP BY DATE(created_at), model
ORDER BY date DESC;
```

### Check Cache Statistics

```bash
# Total cache size
du -sh cache/

# Number of cached files
find cache/ -type f | wc -l

# Oldest cached files
find cache/ -type f -printf '%T+ %p\n' | sort | head -20
```

---

## Getting Help

### Logs to Collect

When reporting issues, include:

1. **Error message** (full stack trace)
2. **Environment**:
   ```bash
   node --version
   pnpm --version
   ffmpeg -version
   cat .env | grep -v "KEY\|SECRET\|TOKEN"  # Don't share secrets!
   ```
3. **Service test output**:
   ```bash
   cd apps/api
   pnpm test > test-output.txt 2>&1
   ```
4. **Supabase logs** (Dashboard → Logs)
5. **Replicate dashboard** (Account → Billing → Usage)

### Common Resolution Steps

1. **Restart everything**:
   ```bash
   # Stop all processes
   # Clear node_modules
   rm -rf node_modules apps/*/node_modules
   pnpm install
   ```

2. **Verify .env**:
   ```bash
   # Check all required variables are set
   cat .env
   ```

3. **Test services individually**:
   ```bash
   pnpm test:services
   ```

4. **Check API status**:
   - Supabase: https://status.supabase.com
   - Replicate: https://status.replicate.com
   - YouTube: https://www.google.com/appsstatus

---

## Performance Optimization

### Speed up video generation

1. **Use Flux Schnell** for all B-roll (not Flux Dev)
2. **Cache aggressively** (check Supabase before generating)
3. **Parallel processing**:
   ```javascript
   // Generate images in parallel
   const promises = prompts.map(p => replicate.generateBulkImages([p]));
   const images = await Promise.all(promises);
   ```
4. **Optimize Remotion rendering**:
   ```typescript
   Config.setConcurrency(4); // Use all CPU cores
   Config.setVideoImageFormat('jpeg'); // Faster than PNG
   ```

### Reduce costs

1. **Always check cache first**
2. **Reuse generic images** (Angular logo, TypeScript syntax)
3. **Batch video generation** (amortize setup time)
4. **Monitor spending**:
   ```sql
   SELECT SUM(cost) FROM image_cache WHERE created_at >= NOW() - INTERVAL '7 days';
   ```

### Improve video quality

1. **Use af_bella voice** (clearest for tech content)
2. **Set speed to 0.95-1.0** (avoid robotic sound)
3. **Use Flux Dev for thumbnails** (worth the extra cost)
4. **Test prompts** before bulk generation
5. **Review videos manually** before publishing
