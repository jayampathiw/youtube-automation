const crypto = require('crypto');
const fs = require('fs').promises;
const path = require('path');

/**
 * Caching Utilities
 * File-based and database-backed caching for images, audio, and API responses
 */

const CACHE_DIR = process.env.CACHE_DIR || './cache';

/**
 * Generate cache key from data
 * @param {string|object} data - Data to hash
 * @returns {string} - MD5 hash
 */
function generateCacheKey(data) {
  const content = typeof data === 'string' ? data : JSON.stringify(data);
  return crypto.createHash('md5').update(content).digest('hex');
}

/**
 * Check if cached file exists
 * @param {string} cacheKey - Cache key (hash)
 * @param {string} subdir - Subdirectory (e.g., 'images', 'audio')
 * @returns {Promise<string|null>} - Path to cached file or null
 */
async function getCachedFile(cacheKey, subdir = '') {
  try {
    const cachePath = path.join(CACHE_DIR, subdir, cacheKey);
    await fs.access(cachePath);
    return cachePath;
  } catch {
    return null; // File doesn't exist
  }
}

/**
 * Save file to cache
 * @param {string} cacheKey - Cache key (hash)
 * @param {Buffer|string} content - File content
 * @param {string} subdir - Subdirectory (e.g., 'images', 'audio')
 * @param {string} extension - File extension (e.g., '.jpg', '.wav')
 * @returns {Promise<string>} - Path to cached file
 */
async function saveCachedFile(cacheKey, content, subdir = '', extension = '') {
  try {
    const cacheSubdir = path.join(CACHE_DIR, subdir);
    await fs.mkdir(cacheSubdir, { recursive: true });

    const cachePath = path.join(cacheSubdir, cacheKey + extension);
    await fs.writeFile(cachePath, content);

    console.log(`💾 Cached file: ${cachePath}`);
    return cachePath;
  } catch (error) {
    console.error('❌ Error saving cached file:', error);
    throw error;
  }
}

/**
 * Download and cache remote file (e.g., Replicate image)
 * @param {string} url - Remote file URL
 * @param {string} subdir - Subdirectory (e.g., 'images')
 * @returns {Promise<string>} - Path to cached file
 */
async function downloadAndCache(url, subdir = 'images') {
  try {
    // TODO: Implement file download and caching
    // 1. Generate cache key from URL
    // 2. Check if already cached
    // 3. Download file if not cached
    // 4. Save to cache directory
    // 5. Return local path

    // Example implementation:
    // const cacheKey = generateCacheKey(url);
    // const extension = path.extname(new URL(url).pathname) || '.jpg';
    //
    // const cached = await getCachedFile(cacheKey + extension, subdir);
    // if (cached) return cached;
    //
    // const response = await fetch(url);
    // const buffer = await response.arrayBuffer();
    // return saveCachedFile(cacheKey, Buffer.from(buffer), subdir, extension);

    throw new Error('downloadAndCache() not implemented yet');
  } catch (error) {
    console.error('❌ Error downloading and caching file:', error);
    throw error;
  }
}

/**
 * Clear cache directory
 * @param {string} subdir - Subdirectory to clear (empty = all)
 * @param {number} olderThanDays - Only delete files older than X days
 * @returns {Promise<number>} - Number of files deleted
 */
async function clearCache(subdir = '', olderThanDays = 0) {
  try {
    const targetDir = path.join(CACHE_DIR, subdir);
    const files = await fs.readdir(targetDir);

    let deletedCount = 0;
    const now = Date.now();
    const maxAge = olderThanDays * 24 * 60 * 60 * 1000;

    for (const file of files) {
      const filePath = path.join(targetDir, file);
      const stats = await fs.stat(filePath);

      if (olderThanDays === 0 || (now - stats.mtimeMs > maxAge)) {
        await fs.unlink(filePath);
        deletedCount++;
      }
    }

    console.log(`🗑️  Cleared ${deletedCount} cached files from ${targetDir}`);
    return deletedCount;
  } catch (error) {
    console.error('❌ Error clearing cache:', error);
    throw error;
  }
}

/**
 * Get cache statistics (size, file count)
 * @returns {Promise<object>} - Cache statistics
 */
async function getCacheStats() {
  try {
    const stats = {
      totalFiles: 0,
      totalSize: 0,
      bySubdir: {}
    };

    // TODO: Implement cache statistics
    // 1. Walk through all cache subdirectories
    // 2. Count files and calculate sizes
    // 3. Group by subdirectory

    return stats;
  } catch (error) {
    console.error('❌ Error getting cache stats:', error);
    throw error;
  }
}

module.exports = {
  generateCacheKey,
  getCachedFile,
  saveCachedFile,
  downloadAndCache,
  clearCache,
  getCacheStats
};
