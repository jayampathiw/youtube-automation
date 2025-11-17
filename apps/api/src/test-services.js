require('dotenv').config({ path: '../../.env' });
const { SupabaseService } = require('./services/supabase');
const { KokoroTTSService } = require('./services/kokoro-tts');
const { ReplicateService } = require('./services/replicate');

async function testServices() {
  console.log('\n🧪 Testing YouTube Automation Services...\n');
  console.log('='.repeat(50));

  // Test 1: Supabase
  console.log('\n1️⃣  Testing Supabase...');
  try {
    const supabase = new SupabaseService();

    const testVideo = await supabase.saveVideo({
      title: 'Test Video - Angular Dependency Injection',
      description: 'Testing Supabase integration for YouTube automation',
      script: 'This is a test script for Angular DI tutorial.',
      scriptSource: 'test',
      tags: ['angular', 'dependency-injection', 'typescript'],
      category: 'Education'
    });

    console.log('✅ Supabase working!');
    console.log(`   Video ID: ${testVideo.id}`);
    console.log(`   Created: ${testVideo.created_at}`);
  } catch (error) {
    console.error('❌ Supabase failed:', error.message);
  }

  // Test 2: Kokoro TTS
  console.log('\n2️⃣  Testing Kokoro TTS...');
  try {
    const kokoro = new KokoroTTSService();

    console.log('Available voices:', Object.keys(kokoro.getAvailableVoices()));

    const audioPath = await kokoro.generateVoice(
      'Angular dependency injection is a design pattern that provides dependencies to components.',
      'af_bella',
      1.0
    );

    console.log('✅ Kokoro TTS working!');
    console.log(`   Audio saved: ${audioPath}`);
  } catch (error) {
    console.error('❌ Kokoro TTS failed:', error.message);
    console.error('   Make sure KOKORO_PYTHON_PATH and KOKORO_SCRIPT_PATH are set correctly in .env');
  }

  // Test 3: Replicate (Images)
  console.log('\n3️⃣  Testing Replicate image generation...');
  try {
    const replicate = new ReplicateService();

    const imageUrl = await replicate.generateBulkImages([
      'Angular logo with modern tech background, professional, clean'
    ]);

    console.log('✅ Replicate working!');
    console.log(`   Image URL: ${imageUrl[0]}`);
  } catch (error) {
    console.error('❌ Replicate failed:', error.message);
    console.error('   Make sure REPLICATE_API_TOKEN is set in .env');
  }

  console.log('\n' + '='.repeat(50));
  console.log('✅ Service testing complete!\n');
}

testServices();
