const ffmpeg = require('fluent-ffmpeg');
const ffmpegStatic = require('ffmpeg-static');
const path = require('path');
const fs = require('fs').promises;

// Set ffmpeg path to the static binary
ffmpeg.setFfmpegPath(ffmpegStatic);

/**
 * FFmpeg Service
 * Handles video optimization, audio merging, and thumbnail extraction
 */
class FFmpegService {
  constructor() {
    this.defaultOptions = {
      codec: 'libx264',
      preset: 'medium', // fast, medium, slow
      crf: 23, // 18-28 (lower = higher quality)
      audioBitrate: '128k',
      audioCodec: 'aac',
      resolution: process.env.DEFAULT_RESOLUTION || '1280x720',
      fps: 30
    };
  }

  /**
   * Optimize video for YouTube upload
   * Compresses video while maintaining quality (target: <100MB)
   * @param {string} inputPath - Path to raw video
   * @param {string} outputPath - Path for optimized video
   * @param {object} options - Custom FFmpeg options
   * @returns {Promise<string>} - Path to optimized video
   */
  async optimizeVideo(inputPath, outputPath, options = {}) {
    try {
      console.log('⚙️  Optimizing video with FFmpeg...');
      console.log(`   Input: ${inputPath}`);
      console.log(`   Output: ${outputPath}`);

      const opts = { ...this.defaultOptions, ...options };

      // TODO: Implement video optimization
      // return new Promise((resolve, reject) => {
      //   ffmpeg(inputPath)
      //     .videoCodec(opts.codec)
      //     .outputOptions([
      //       `-preset ${opts.preset}`,
      //       `-crf ${opts.crf}`,
      //       `-pix_fmt yuv420p`
      //     ])
      //     .audioCodec(opts.audioCodec)
      //     .audioBitrate(opts.audioBitrate)
      //     .size(opts.resolution)
      //     .fps(opts.fps)
      //     .on('progress', (progress) => {
      //       console.log(`   Progress: ${progress.percent?.toFixed(1)}%`);
      //     })
      //     .on('end', () => {
      //       console.log('✅ Video optimization complete');
      //       resolve(outputPath);
      //     })
      //     .on('error', (err) => {
      //       console.error('❌ FFmpeg error:', err);
      //       reject(err);
      //     })
      //     .save(outputPath);
      // });

      throw new Error('FFmpegService.optimizeVideo() not implemented yet');
    } catch (error) {
      console.error('❌ Error optimizing video:', error);
      throw error;
    }
  }

  /**
   * Merge multiple audio files into one
   * Used for combining TTS chunks from generateLongVoice()
   * @param {string[]} audioPaths - Array of audio file paths
   * @param {string} outputPath - Path for merged audio
   * @returns {Promise<string>} - Path to merged audio
   */
  async mergeAudioFiles(audioPaths, outputPath) {
    try {
      console.log(`🎵 Merging ${audioPaths.length} audio files...`);

      // TODO: Implement audio merging
      // Create a concat file for FFmpeg
      // const concatFilePath = path.join(path.dirname(outputPath), 'concat.txt');
      // const concatContent = audioPaths.map(p => `file '${p}'`).join('\n');
      // await fs.writeFile(concatFilePath, concatContent);

      // return new Promise((resolve, reject) => {
      //   ffmpeg()
      //     .input(concatFilePath)
      //     .inputOptions(['-f concat', '-safe 0'])
      //     .audioCodec('copy')
      //     .on('end', async () => {
      //       await fs.unlink(concatFilePath); // Clean up
      //       console.log('✅ Audio merge complete');
      //       resolve(outputPath);
      //     })
      //     .on('error', (err) => {
      //       console.error('❌ FFmpeg merge error:', err);
      //       reject(err);
      //     })
      //     .save(outputPath);
      // });

      throw new Error('FFmpegService.mergeAudioFiles() not implemented yet');
    } catch (error) {
      console.error('❌ Error merging audio files:', error);
      throw error;
    }
  }

  /**
   * Extract a frame from video as thumbnail
   * Alternative to Replicate-generated thumbnails
   * @param {string} videoPath - Path to video file
   * @param {number} timestamp - Time in seconds to extract frame
   * @param {string} outputPath - Path for thumbnail image
   * @returns {Promise<string>} - Path to thumbnail
   */
  async extractThumbnail(videoPath, timestamp = 5, outputPath) {
    try {
      console.log(`🖼️  Extracting thumbnail at ${timestamp}s...`);

      // TODO: Implement thumbnail extraction
      // return new Promise((resolve, reject) => {
      //   ffmpeg(videoPath)
      //     .screenshots({
      //       timestamps: [timestamp],
      //       filename: path.basename(outputPath),
      //       folder: path.dirname(outputPath),
      //       size: '1280x720'
      //     })
      //     .on('end', () => {
      //       console.log('✅ Thumbnail extracted');
      //       resolve(outputPath);
      //     })
      //     .on('error', (err) => {
      //       console.error('❌ FFmpeg thumbnail error:', err);
      //       reject(err);
      //     });
      // });

      throw new Error('FFmpegService.extractThumbnail() not implemented yet');
    } catch (error) {
      console.error('❌ Error extracting thumbnail:', error);
      throw error;
    }
  }

  /**
   * Get video metadata (duration, resolution, codec)
   * @param {string} videoPath - Path to video file
   * @returns {Promise<object>} - Video metadata
   */
  async getVideoMetadata(videoPath) {
    try {
      // TODO: Implement metadata extraction using ffmpeg.ffprobe()

      throw new Error('FFmpegService.getVideoMetadata() not implemented yet');
    } catch (error) {
      console.error('❌ Error getting video metadata:', error);
      throw error;
    }
  }
}

module.exports = { FFmpegService };
