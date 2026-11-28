# Horror Shorts

Animated creepy-cute horror stories, one complete story per ~1-minute vertical video.

- `engine/` – story-to-video engine (cartoon art, narrator voice, sound, captions)
- `episodes/` – one JSON file per story, plus `log.json` of everything made
- `CLAUDE.md` – the steps each scheduled run follows
- `POSTING.md` – how videos get published

Build one: `bash setup.sh && python3 -m engine.build episodes/<slug>.json`
