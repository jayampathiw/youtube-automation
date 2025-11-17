const fs = require('fs').promises;
const path = require('path');

/**
 * Music Library Selector
 * Manages background music selection for videos
 *
 * Music should be organized in: assets/music/{upbeat|calm|dramatic}/
 */

const MUSIC_DIR = process.env.MUSIC_DIR || './assets/music';

/**
 * Music categories and their characteristics
 */
const MUSIC_CATEGORIES = {
  upbeat: {
    description: 'Energetic, modern, tech-focused',
    useCase: 'Quick tips, feature showcases, introductions'
  },
  calm: {
    description: 'Ambient, focused, minimal distraction',
    useCase: 'In-depth tutorials, debugging sessions'
  },
  dramatic: {
    description: 'Epic, cinematic, impactful',
    useCase: 'Product launches, major announcements'
  }
};

/**
 * Select a background music track
 * @param {string} category - Music category: 'upbeat' | 'calm' | 'dramatic'
 * @param {object} options - Selection options
 * @param {string} options.mood - Specific mood (optional)
 * @param {number} options.duration - Minimum duration in seconds (optional)
 * @returns {Promise<string>} - Path to selected music file
 */
async function selectTrack(category = 'calm', options = {}) {
  try {
    if (!MUSIC_CATEGORIES[category]) {
      throw new Error(`Invalid category: ${category}. Valid: ${Object.keys(MUSIC_CATEGORIES).join(', ')}`);
    }

    const categoryPath = path.join(MUSIC_DIR, category);

    // TODO: Implement music selection logic
    // 1. Check if category directory exists
    // 2. List all music files (.mp3, .wav, .ogg)
    // 3. Filter by duration if specified
    // 4. Return random track or specific track by mood

    // For now, return placeholder
    console.log(`🎵 Selecting ${category} background music...`);

    // Example implementation:
    // const files = await fs.readdir(categoryPath);
    // const musicFiles = files.filter(f => /\.(mp3|wav|ogg)$/i.test(f));
    //
    // if (musicFiles.length === 0) {
    //   console.warn(`⚠️  No music files found in ${categoryPath}`);
    //   return null;
    // }
    //
    // // Random selection
    // const selected = musicFiles[Math.floor(Math.random() * musicFiles.length)];
    // return path.join(categoryPath, selected);

    throw new Error('selectTrack() not implemented yet. Add music files to assets/music/');
  } catch (error) {
    console.error('❌ Error selecting music track:', error);
    throw error;
  }
}

/**
 * Get music track metadata (duration, BPM, mood)
 * @param {string} trackPath - Path to music file
 * @returns {Promise<object>} - Track metadata
 */
async function getTrackMetadata(trackPath) {
  try {
    // TODO: Use ffmpeg or music-metadata library to extract:
    // - Duration
    // - BPM (if available)
    // - Mood tags (if available)

    throw new Error('getTrackMetadata() not implemented yet');
  } catch (error) {
    console.error('❌ Error getting track metadata:', error);
    throw error;
  }
}

/**
 * List all available music tracks by category
 * @returns {Promise<object>} - Object with categories and their tracks
 */
async function listAllTracks() {
  try {
    const result = {};

    for (const category of Object.keys(MUSIC_CATEGORIES)) {
      const categoryPath = path.join(MUSIC_DIR, category);

      try {
        const files = await fs.readdir(categoryPath);
        const musicFiles = files.filter(f => /\.(mp3|wav|ogg)$/i.test(f));
        result[category] = musicFiles.map(f => ({
          filename: f,
          path: path.join(categoryPath, f),
          category
        }));
      } catch (err) {
        // Directory doesn't exist yet
        result[category] = [];
      }
    }

    return result;
  } catch (error) {
    console.error('❌ Error listing tracks:', error);
    throw error;
  }
}

/**
 * Get recommended music category for video topic
 * @param {string} topic - Video topic or title
 * @returns {string} - Recommended category
 */
function recommendCategory(topic) {
  const topicLower = topic.toLowerCase();

  // Keywords for upbeat music
  if (topicLower.includes('new') ||
      topicLower.includes('quick') ||
      topicLower.includes('intro') ||
      topicLower.includes('overview')) {
    return 'upbeat';
  }

  // Keywords for dramatic music
  if (topicLower.includes('advanced') ||
      topicLower.includes('mastery') ||
      topicLower.includes('complete guide') ||
      topicLower.includes('ultimate')) {
    return 'dramatic';
  }

  // Default to calm for most tutorials
  return 'calm';
}

module.exports = {
  selectTrack,
  getTrackMetadata,
  listAllTracks,
  recommendCategory,
  MUSIC_CATEGORIES
};
