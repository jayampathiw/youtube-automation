const { PythonShell } = require('python-shell');
const path = require('path');
const fs = require('fs').promises;
const crypto = require('crypto');

class KokoroTTSService {
  constructor() {
    this.pythonPath = process.env.KOKORO_PYTHON_PATH;
    this.scriptPath = process.env.KOKORO_SCRIPT_PATH;
    this.defaultVoice = process.env.KOKORO_DEFAULT_VOICE || 'af_bella';
    this.defaultSpeed = parseFloat(process.env.KOKORO_SPEED) || 1.0;
    this.outputDir = path.join(process.env.OUTPUT_DIR || './output', 'audio');
  }

  /**
   * Generate voice using Kokoro TTS
   * @param {string} text - Text to convert to speech
   * @param {string} voice - Voice name (e.g., 'af_bella')
   * @param {number} speed - Speech speed (0.5 - 2.0)
   * @returns {Promise<string>} - Path to generated audio file
   */
  async generateVoice(text, voice = null, speed = null) {
    try {
      // Ensure output directory exists
      await fs.mkdir(this.outputDir, { recursive: true });

      // Generate unique filename based on text hash
      const textHash = crypto.createHash('md5').update(text).digest('hex');
      const outputFilename = `voice_${textHash}.wav`;
      const outputPath = path.join(this.outputDir, outputFilename);

      // Check if already generated (cache)
      try {
        await fs.access(outputPath);
        console.log('✅ Using cached voice:', outputFilename);
        return outputPath;
      } catch {
        // File doesn't exist, generate it
      }

      const voiceName = voice || this.defaultVoice;
      const voiceSpeed = speed || this.defaultSpeed;

      console.log(`🎙️  Generating voice with Kokoro TTS...`);
      console.log(`   Text length: ${text.length} characters`);
      console.log(`   Voice: ${voiceName}`);
      console.log(`   Speed: ${voiceSpeed}x`);

      const options = {
        mode: 'text',
        pythonPath: this.pythonPath,
        pythonOptions: ['-u'],
        scriptPath: path.dirname(this.scriptPath),
        args: [text, outputPath, voiceName, voiceSpeed.toString()]
      };

      const results = await PythonShell.run(path.basename(this.scriptPath), options);

      // Parse result
      const result = JSON.parse(results[results.length - 1]);

      if (!result.success) {
        throw new Error(`Kokoro TTS failed: ${result.error}`);
      }

      console.log('✅ Voice generated successfully:', outputFilename);
      return outputPath;

    } catch (error) {
      console.error('❌ Error generating voice:', error);
      throw error;
    }
  }

  /**
   * Generate voice for long text (splits into chunks)
   */
  async generateLongVoice(text, voice = null, speed = null) {
    const maxChars = 500; // Kokoro works best with shorter chunks

    if (text.length <= maxChars) {
      return this.generateVoice(text, voice, speed);
    }

    // Split by sentences
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    const chunks = [];
    let currentChunk = '';

    for (const sentence of sentences) {
      if ((currentChunk + sentence).length > maxChars) {
        if (currentChunk) chunks.push(currentChunk);
        currentChunk = sentence;
      } else {
        currentChunk += sentence;
      }
    }
    if (currentChunk) chunks.push(currentChunk);

    console.log(`📝 Generating ${chunks.length} voice chunks...`);

    // Generate all chunks
    const audioPaths = [];
    for (let i = 0; i < chunks.length; i++) {
      console.log(`   Chunk ${i + 1}/${chunks.length}...`);
      const audioPath = await this.generateVoice(chunks[i], voice, speed);
      audioPaths.push(audioPath);
    }

    // TODO: Merge audio files using FFmpeg
    // For now, return array of paths
    return audioPaths;
  }

  /**
   * Available voices
   */
  getAvailableVoices() {
    return {
      // Professional (Recommended for tutorials)
      'af_bella': 'Clear, youthful female - Best for tutorials',
      'af_sarah': 'Warm, professional female',
      'am_adam': 'Clear, authoritative male',
      'am_michael': 'Deep, professional male',

      // Other options
      'af_nicole': 'Energetic female',
      'bf_emma': 'British female',
      'bm_george': 'British male'
    };
  }
}

module.exports = { KokoroTTSService };
