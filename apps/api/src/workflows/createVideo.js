require('dotenv').config();
const path = require('path');
const fs = require('fs').promises;
const { SupabaseService } = require('../services/supabase');
const { KokoroTTSService } = require('../services/kokoro-tts');
const { ReplicateService } = require('../services/replicate');
const { FFmpegService } = require('../services/ffmpeg');
const { YouTubeService } = require('../services/youtube');
const { selectTrack, recommendCategory } = require('../lib/music');

/**
 * Full Video Creation Workflow
 * Orchestrates all services to generate a complete YouTube video
 *
 * Usage: node src/workflows/createVideo.js <script-path>
 */

/**
 * Load and parse script file
 * @param {string} scriptPath - Path to script markdown file
 * @returns {Promise<object>} - Parsed script data
 */
async function loadScript(scriptPath) {
  try {
    const content = await fs.readFile(scriptPath, 'utf-8');

    // TODO: Implement markdown parsing
    // Extract:
    // - title
    // - description
    // - narration text
    // - image prompts
    // - thumbnail prompt
    // - tags

    // For now, return placeholder structure
    return {
      title: 'Sample Video Title',
      description: 'Sample video description',
      narration: 'Sample narration text...',
      imagePrompts: [
        'Angular logo on dark background',
        'TypeScript code example'
      ],
      thumbnailPrompt: 'Angular tutorial thumbnail',
      tags: ['angular', 'typescript', 'tutorial']
    };
  } catch (error) {
    console.error('❌ Error loading script:', error);
    throw error;
  }
}

/**
 * Main workflow function
 * @param {string} scriptPath - Path to script file
 * @param {object} options - Workflow options
 * @returns {Promise<object>} - Created video metadata
 */
async function createVideo(scriptPath, options = {}) {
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
    console.log(`   Title: ${script.title}\n`);

    // 2. Save to Supabase
    console.log('💾 Saving video metadata to database...');
    const video = await supabase.saveVideo({
      title: script.title,
      description: script.description,
      script: script.narration,
      tags: script.tags,
      script_source: 'manual'
    });
    console.log(`   Video ID: ${video.id}\n`);

    // 3. Generate voice
    console.log('🎙️  Generating voice narration...');
    const audioPath = await tts.generateVoice(
      script.narration,
      options.voice || 'af_bella',
      options.speed || 1.0
    );
    console.log(`   Audio: ${audioPath}\n`);

    // 4. Generate images (with caching)
    console.log('🎨 Generating images...');
    const images = [];
    for (let i = 0; i < script.imagePrompts.length; i++) {
      const prompt = script.imagePrompts[i];
      console.log(`   Image ${i + 1}/${script.imagePrompts.length}: ${prompt.substring(0, 50)}...`);

      // Check cache first
      const cached = await supabase.getCachedImage(prompt, 'flux-schnell');
      if (cached) {
        console.log('   ✅ Using cached image');
        images.push(cached);
      } else {
        // Generate new
        const [newUrl] = await replicate.generateBulkImages([prompt]);
        await supabase.cacheImage(prompt, newUrl, 'flux-schnell', 0.003);
        images.push(newUrl);
      }
    }
    console.log(`   Generated ${images.length} images\n`);

    // 5. Generate thumbnail
    console.log('🖼️  Generating thumbnail...');
    const thumbnailCached = await supabase.getCachedImage(script.thumbnailPrompt, 'flux-dev');
    const thumbnail = thumbnailCached || await replicate.generateThumbnail(script.thumbnailPrompt);
    if (!thumbnailCached) {
      await supabase.cacheImage(script.thumbnailPrompt, thumbnail, 'flux-dev', 0.055);
    }
    console.log(`   Thumbnail: ${thumbnail}\n`);

    // 6. Select background music
    console.log('🎵 Selecting background music...');
    const musicCategory = recommendCategory(script.title);
    let musicTrack = null;
    try {
      musicTrack = await selectTrack(musicCategory);
      console.log(`   Music: ${musicCategory} - ${musicTrack}\n`);
    } catch (err) {
      console.log(`   ⚠️  No music available (${err.message})\n`);
    }

    // 7. Render video with Remotion
    console.log('🎬 Rendering video with Remotion...');
    console.log('   ⚠️  Remotion rendering not implemented yet');
    console.log('   TODO: Use @remotion/renderer to create video\n');

    // TODO: Implement Remotion rendering
    // const { renderMedia } = require('@remotion/renderer');
    // const rawPath = path.join(process.env.OUTPUT_DIR, 'raw', `${video.id}.mp4`);
    // await renderMedia({
    //   composition: 'AngularTutorial',
    //   serveUrl: path.join(__dirname, '../../video-generator/src/index.tsx'),
    //   outputLocation: rawPath,
    //   inputProps: {
    //     title: script.title,
    //     script: script.narration,
    //     audioPath,
    //     images,
    //     backgroundMusic: musicTrack
    //   }
    // });

    const rawPath = `output/raw/${video.id}.mp4`;
    const optimizedPath = `output/optimized/${video.id}.mp4`;

    // 8. Optimize video
    console.log('⚙️  Optimizing video...');
    console.log('   ⚠️  FFmpeg optimization not implemented yet\n');
    // await ffmpeg.optimizeVideo(rawPath, optimizedPath);

    // 9. Upload to YouTube (if enabled)
    if (process.env.AUTO_UPLOAD === 'true') {
      console.log('📤 Uploading to YouTube...');
      console.log('   ⚠️  YouTube upload not implemented yet\n');

      // TODO: Implement YouTube upload
      // const youtube = new YouTubeService();
      // const result = await youtube.uploadVideo(optimizedPath, {
      //   title: script.title,
      //   description: script.description,
      //   tags: script.tags,
      //   privacyStatus: options.privacyStatus || 'private'
      // });
      // await youtube.setThumbnail(result.videoId, thumbnail);
      // await supabase.updateVideoStatus(video.id, 'uploaded', result.videoId);
      // console.log(`   ✅ Video uploaded: https://youtube.com/watch?v=${result.videoId}\n`);
    } else {
      console.log('📦 Video ready for manual upload\n');
      console.log(`   Raw: ${rawPath}`);
      console.log(`   Optimized: ${optimizedPath}\n`);
    }

    console.log('✅ Video creation workflow complete!');
    return video;

  } catch (error) {
    console.error('\n❌ Video creation failed:', error);
    throw error;
  }
}

// CLI usage
if (require.main === module) {
  const scriptPath = process.argv[2];

  if (!scriptPath) {
    console.error('Usage: node createVideo.js <script-path>');
    console.error('Example: node createVideo.js ../../scripts/video-scripts/angular-signals.md');
    process.exit(1);
  }

  createVideo(scriptPath)
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { createVideo, loadScript };
