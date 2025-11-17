# Replicate API Setup Guide

## Why Replicate?

Replicate provides access to state-of-the-art AI models for image generation, including:
- **Flux Schnell** - Fast, high-quality image generation
- **Flux Dev** - Premium quality for thumbnails
- **100% commercial license** - Safe for monetized YouTube

---

## Step 1: Create Replicate Account (5 minutes)

1. Go to https://replicate.com
2. Click **"Sign up"**
3. Sign up with GitHub, Google, or Email
4. Verify your email

---

## Step 2: Add Payment Method

1. Go to **Settings** → **Billing**
2. Add a credit/debit card
3. **Don't worry:** You only pay for what you use
4. **Free tier:** First $5 in credits (test for free!)

---

## Step 3: Get API Token

1. Go to **Account** → **API Tokens**
2. Click **"Create token"**
3. Name it: "YouTube Automation"
4. Copy the token (starts with `r8_`)

**Example:** `r8_AbCdEfGhIjKlMnOpQrStUvWxYz1234567890`

---

## Step 4: Add to Your .env File

1. Open: `/home/jayam/projects/work/youtube-automation/.env`
2. Find the line: `REPLICATE_API_TOKEN=r8_your_token_here`
3. Replace with your actual token:
   ```env
   REPLICATE_API_TOKEN=r8_AbCdEfGhIjKlMnOpQrStUvWxYz1234567890
   ```
4. Save the file

---

## Step 5: Test the Integration

```bash
cd /home/jayam/projects/work/youtube-automation/apps/api
pnpm test
```

You should see:
```
3️⃣  Testing Replicate image generation...
🎨 Generating 1 images with Flux Schnell...
   Image 1/1: Angular logo with modern tech...
✅ All images generated successfully
✅ Replicate working!
   Image URL: https://replicate.delivery/...
```

---

## Available Models

### 1. Flux Schnell (Fast Generation)
- **Model:** `black-forest-labs/flux-schnell`
- **Speed:** 2-3 seconds
- **Cost:** $0.003 per image
- **Use:** B-roll images, diagrams

**Example usage in code:**
```javascript
const replicate = new ReplicateService();

const images = await replicate.generateBulkImages([
  "Angular dependency injection diagram, clean, educational",
  "TypeScript code editor, dark theme, professional",
  "Modern web development workspace, minimalist"
]);
```

### 2. Flux Dev (High Quality)
- **Model:** `black-forest-labs/flux-dev`
- **Speed:** 10-15 seconds
- **Cost:** $0.055 per image
- **Use:** YouTube thumbnails only

**Example usage:**
```javascript
const thumbnail = await replicate.generateThumbnail(
  "Angular Tutorial - Dependency Injection - bold text, red theme, eye-catching"
);
```

---

## Pricing Examples

### Scenario 1: 10 Videos/Month
```
B-roll: 10 videos × 5 images × $0.003 = $0.15
Thumbnails: 10 videos × 1 × $0.055 = $0.55
Total: $0.70/month
```

### Scenario 2: 100 Videos/Month
```
B-roll: 100 videos × 5 images × $0.003 = $1.50
Thumbnails: 100 videos × 1 × $0.055 = $5.50
Total: $7.00/month
```

### Scenario 3: 500 Videos/Month (Heavy use)
```
B-roll: 500 videos × 5 images × $0.003 = $7.50
Thumbnails: 500 videos × 1 × $0.055 = $27.50
Total: $35.00/month
```

**Still cheaper than hiring a designer!**

---

## Best Practices for Prompts

### Good Prompts for Angular Tutorials:

**B-roll Images:**
```
✅ "Angular CLI terminal, modern dark theme, clean code visible"
✅ "Dependency injection diagram, colorful arrows, educational style"
✅ "TypeScript interface code, VSCode editor, professional"
✅ "Angular components tree structure, organized, clear"
✅ "Modern web developer workspace, multiple monitors, Angular logo"
```

**YouTube Thumbnails:**
```
✅ "Angular Dependency Injection - bold red text, Angular logo,
    professional, YouTube thumbnail, eye-catching, 1280x720"
✅ "Learn Angular Services - large text, code background,
    vibrant colors, professional thumbnail"
✅ "Angular Tutorial Part 1 - minimalist design, Angular shield,
    clean typography, YouTube style"
```

### Avoid These:
```
❌ "angular" (too vague)
❌ "code" (too generic)
❌ "tutorial image" (not specific enough)
```

---

## Image Caching Strategy

We cache images in Supabase to avoid regenerating the same prompt:

```javascript
// Check cache first
const cached = await supabase.getCachedImage(prompt);
if (cached) {
  return cached; // Use cached URL
}

// Generate new if not cached
const imageUrl = await replicate.generateBulkImages([prompt]);
await supabase.cacheImage(prompt, imageUrl[0]);
```

**Benefits:**
- Save money (don't regenerate same images)
- Faster video generation
- Track costs in database

---

## Monitoring Costs

### Check Usage:
1. Go to https://replicate.com/account/billing
2. View current month usage
3. See cost per model

### Set Budget Alerts:
1. Go to **Settings** → **Billing**
2. Set monthly budget limit
3. Get email alerts at 50%, 80%, 100%

---

## Troubleshooting

### Error: "Invalid API token"
```bash
# Check your .env file
cat /home/jayam/projects/work/youtube-automation/.env | grep REPLICATE

# Make sure no extra spaces
REPLICATE_API_TOKEN=r8_your_token_here  # Wrong (space after)
REPLICATE_API_TOKEN=r8_your_token_here  # Correct
```

### Error: "Insufficient credits"
1. Go to https://replicate.com/account/billing
2. Add payment method
3. Your account will auto-charge as needed

### Error: "Rate limit exceeded"
- Free tier: 50 requests/minute
- Paid tier: 500 requests/minute
- Add delays between bulk generations

---

## Advanced: Multiple Models

Replicate has 1000+ models. You can use others:

**SDXL (Alternative image model):**
```javascript
const output = await this.replicate.run(
  "stability-ai/sdxl",
  {
    input: {
      prompt: "Your prompt",
      width: 1280,
      height: 720
    }
  }
);
```

**Video generation (future):**
```javascript
// Generate short video clips
const output = await this.replicate.run(
  "deforum/deforum_stable_diffusion",
  { input: { prompt: "Code animation" } }
);
```

---

## Summary

✅ **Setup:** 5 minutes
✅ **Cost:** ~$7/month for 100 videos
✅ **Quality:** Professional AI-generated images
✅ **License:** Commercial-safe
✅ **Unique:** 100% unique visuals

**Next:** Test with your first Angular tutorial!
