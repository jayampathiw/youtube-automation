# Documentation

Detailed documentation for the YouTube Automation project.

## Quick Navigation

| Document | Purpose | When to Use |
|----------|---------|-------------|
| **[SERVICES.md](SERVICES.md)** | Complete API reference for all services | When implementing or using any service (Supabase, TTS, Replicate, etc.) |
| **[WORKFLOW.md](WORKFLOW.md)** | Full video creation workflow | When creating videos or understanding the end-to-end process |
| **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** | Debugging guide and solutions | When encountering errors or issues |
| **[CONTENT_STRATEGY.md](CONTENT_STRATEGY.md)** | NG Forge channel strategy | When planning content, optimizing SEO, or understanding the channel vision |

## Documentation Structure

### SERVICES.md
**Detailed service layer API reference** (~500 lines)

Contains:
- SupabaseService - Database operations and caching
- KokoroTTSService - Text-to-speech generation (Apache 2.0)
- ReplicateService - AI image generation (Flux models)
- YouTubeService - Video upload and metadata (placeholder)
- FFmpegService - Video optimization (placeholder)
- Music Library - Background music selection (placeholder)
- Cache Utilities - File-based caching (placeholder)

Each service includes:
- Method signatures with parameters
- Code examples
- Performance notes
- Troubleshooting tips

### WORKFLOW.md
**Complete development workflow** (~600 lines)

Contains:
- Phase 1: Script Generation (manual/Claude Code)
- Phase 2: Asset Generation (voice, images, music)
- Phase 3: Video Rendering (Remotion)
- Phase 4: Upload to YouTube
- Full workflow orchestration (`createVideo.js`)
- Error handling patterns
- Best practices

### TROUBLESHOOTING.md
**Debugging guide** (~500 lines)

Contains:
- Kokoro TTS issues
- Replicate API issues
- YouTube OAuth issues
- Supabase database issues
- FFmpeg issues
- Remotion issues
- Debugging commands
- Performance optimization

### CONTENT_STRATEGY.md
**NG Forge channel strategy** (~400 lines)

Contains:
- Content pillars (Production Angular, RxJS, Signals, etc.)
- Video style guide (tone, visual, audio)
- SEO optimization (titles, descriptions, tags, thumbnails)
- Content ideas by pillar
- Upload schedule and optimal times
- Analytics and A/B testing
- Monetization strategy
- Community engagement
- Long-term goals

## Getting Started

1. **First time setup?** → Start with main [CLAUDE.md](../CLAUDE.md)
2. **Implementing a service?** → Go to [SERVICES.md](SERVICES.md)
3. **Creating your first video?** → Follow [WORKFLOW.md](WORKFLOW.md)
4. **Encountering an error?** → Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
5. **Planning content?** → Review [CONTENT_STRATEGY.md](CONTENT_STRATEGY.md)

## Additional Resources

Located in the project root:

- `README.md` - Project overview and setup
- `SETUP_SUMMARY.md` - Detailed setup guide with SQL schema
- `REPLICATE_SETUP.md` - Replicate API setup and best practices
- `.env.example` - Environment variable template

## Contributing to Docs

When adding new features or services:

1. Update relevant section in docs (e.g., add method to SERVICES.md)
2. Add workflow steps to WORKFLOW.md if needed
3. Document common errors in TROUBLESHOOTING.md
4. Update main CLAUDE.md if architecture changes
5. Update this README.md if adding new doc files

## Documentation Standards

- **Code examples**: Always include working code snippets
- **Error messages**: Show full error and solution
- **Links**: Use relative links for internal docs
- **Formatting**: Use tables for comparisons, code blocks for examples
- **Updates**: Add "Last Updated" date when making significant changes

---

**Last Updated**: November 2024
