const Replicate = require('replicate');

class ReplicateService {
  constructor() {
    this.replicate = new Replicate({
      auth: process.env.REPLICATE_API_TOKEN
    });
  }

  /**
   * Generate bulk images (B-roll) using Flux Schnell
   * @param {string[]} prompts - Array of image prompts
   * @returns {Promise<string[]>} - Array of image URLs
   */
  async generateBulkImages(prompts) {
    try {
      console.log(`🎨 Generating ${prompts.length} images with Flux Schnell...`);

      const promises = prompts.map(async (prompt, index) => {
        console.log(`   Image ${index + 1}/${prompts.length}: ${prompt.substring(0, 50)}...`);

        const output = await this.replicate.run(
          "black-forest-labs/flux-schnell",
          {
            input: {
              prompt,
              num_outputs: 1,
              aspect_ratio: "16:9",
              output_format: "jpg",
              output_quality: 90
            }
          }
        );

        return Array.isArray(output) ? output[0] : output;
      });

      const results = await Promise.all(promises);
      console.log('✅ All images generated successfully');
      return results;

    } catch (error) {
      console.error('❌ Error generating bulk images:', error);
      throw error;
    }
  }

  /**
   * Generate high-quality thumbnail using Flux Dev
   * @param {string} prompt - Thumbnail description
   * @returns {Promise<string>} - Thumbnail URL
   */
  async generateThumbnail(prompt) {
    try {
      console.log('🖼️  Generating thumbnail with Flux Dev...');
      console.log(`   Prompt: ${prompt}`);

      const output = await this.replicate.run(
        "black-forest-labs/flux-dev",
        {
          input: {
            prompt,
            num_outputs: 1,
            aspect_ratio: "16:9",
            output_format: "png",
            output_quality: 100
          }
        }
      );

      const thumbnailUrl = Array.isArray(output) ? output[0] : output;
      console.log('✅ Thumbnail generated successfully');
      return thumbnailUrl;

    } catch (error) {
      console.error('❌ Error generating thumbnail:', error);
      throw error;
    }
  }
}

module.exports = { ReplicateService };
