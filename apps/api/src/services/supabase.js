const { createClient } = require('@supabase/supabase-js');

class SupabaseService {
  constructor() {
    this.supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY
    );
  }

  // Save video metadata
  async saveVideo(videoData) {
    try {
      const { data, error } = await this.supabase
        .from('videos')
        .insert([{
          title: videoData.title,
          description: videoData.description,
          script: videoData.script,
          script_source: videoData.scriptSource || 'manual',
          tags: videoData.tags || [],
          category: videoData.category || 'Education',
          status: 'draft'
        }])
        .select()
        .single();

      if (error) throw error;
      console.log('✅ Video saved to Supabase:', data.id);
      return data;
    } catch (error) {
      console.error('❌ Error saving video:', error);
      throw error;
    }
  }

  // Get cached image URL by prompt
  async getCachedImage(prompt, model = 'flux-schnell') {
    try {
      const { data, error } = await this.supabase
        .from('image_cache')
        .select('image_url')
        .eq('prompt', prompt)
        .eq('model', model)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data?.image_url || null;
    } catch (error) {
      console.error('Error getting cached image:', error);
      return null;
    }
  }

  // Cache image URL
  async cacheImage(prompt, imageUrl, model = 'flux-schnell', cost = 0.003) {
    try {
      const { data, error } = await this.supabase
        .from('image_cache')
        .upsert([{ prompt, image_url: imageUrl, model, cost }])
        .select()
        .single();

      if (error) throw error;
      console.log('✅ Image cached:', prompt.substring(0, 50) + '...');
      return data;
    } catch (error) {
      console.error('Error caching image:', error);
      throw error;
    }
  }

  // Update video status
  async updateVideoStatus(videoId, status, youtubeId = null) {
    try {
      const updates = { status, updated_at: new Date().toISOString() };
      if (youtubeId) {
        updates.youtube_id = youtubeId;
        updates.published_at = new Date().toISOString();
      }

      const { data, error } = await this.supabase
        .from('videos')
        .update(updates)
        .eq('id', videoId)
        .select()
        .single();

      if (error) throw error;
      console.log('✅ Video status updated:', status);
      return data;
    } catch (error) {
      console.error('Error updating video status:', error);
      throw error;
    }
  }

  // Save Claude Code script
  async saveClaudeScript(topic, scriptContent, metadata = {}) {
    try {
      const { data, error } = await this.supabase
        .from('claude_scripts')
        .insert([{
          topic,
          script_content: scriptContent,
          metadata
        }])
        .select()
        .single();

      if (error) throw error;
      console.log('✅ Claude script saved:', data.id);
      return data;
    } catch (error) {
      console.error('Error saving Claude script:', error);
      throw error;
    }
  }
}

module.exports = { SupabaseService };
