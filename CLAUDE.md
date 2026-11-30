# Horror Shorts: daily run instructions

This repo makes a WEEKLY BATCH of 7 complete, animated, ~1-minute horror stories and schedules them on YouTube,
one per day (see POSTING.md). Repeat steps 1-3 for each of the 7 stories, then post them all.
Each scheduled run starts in a fresh session. Follow these steps in order.

## 0. Setup check
- Run `bash setup.sh` if `models/kokoro-v1.0.onnx` is missing (the environment setup script normally does this).
- Read `config.json` and `episodes/log.json` (every story already made: titles, premises, monsters, settings).

## 1. Write a NEW story
Rules (from the channel owner, do not break them):
- **Horror only.** Alternate `story_type` between `original` (made-up) and `reported` (a creepy account that people have
  reported as real: urban legends, alleged encounters, paranormal reports, famous unexplained events).
  For `reported`: use web search to find a real, publicly documented account; tell it as "reportedly" / "people say";
  never name private individuals or describe real victims; no real crimes against real people.
- **One complete story per video.** It must have a clear ending. Never "Part 1", never "to be continued".
- **Actually scary.** Open with a hook in the first sentence (a rule, a time, a warning). Build dread with small wrong
  details. End on a twist that recontextualizes everything, then the jumpscare. No gore, no harm to children shown on screen.
- **Length:** 110–150 narrated words, total video 45–60 seconds. The build prints the length; if over 60s, cut words.
- **No repeats:** the premise, monster type, setting and twist must differ from every entry in `episodes/log.json`.
  Vary the main character (age/skin/hair/shirt), the creature kind/outfit/eye color and the scene kinds used.

## 2. Turn it into an episode file
Write `episodes/<slug>.json` using `episodes/example-dont-open-the-door.json` as the format reference.
Scene kinds (see `engine/scenes.py`):
- `exterior` – night woods / `place: house|road|woods`, optional `creature`, `hero`, `red_sky`
- `room` – `room: living|bedroom|hallway|basement|kitchen`, `props: [door, bed, closet, window]`, `hero`, `people`,
  `creature` with `reveal_at` (0–1 of the narration), `closet_open_at`, `window_creature`, `light_under_door`
- `door` – door close-up with `knocks`, `clock`, `scratches`
- `window` – looking out a window at a `creature` that fades in at `reveal_at`
- `phone` – text messages appearing (`messages` with `at`, `creepy`, `me`) (no captions on this scene)
- `face` – creature close-up whose grin grows (climax line; use `"echo": true` for whispered lines)
- `jumpscare` – 0.9 s hard scare with loud hit (no text). Put it right after the twist.
- `end` – title card + call to action. Always last, empty text.
Creature kinds: `tall`, `crawler`, `faceless`, `shadow`; outfits 0–3; eye_color `yellow|red|white`.
fx: `flicker`, `shake`, `heartbeat`, `red`, `dark`, `static`, `red_caption`.
sfx (optional `@fraction`): `sting`, `heartbeat`, `creak`, `whisper`, `buzz`, `footsteps`, `thunder`, `static`, `hit`.
To keep the channel from looking mass-produced, you may add a NEW scene kind or prop to `engine/` when a story needs
it (keep the existing ones working).
Fill `post`: `youtube_title` (under 100 chars, ends with #shorts), `caption` (TikTok/Instagram/Facebook, with hashtags),
`description`, `hashtags`.

## 3. Build and check
- `python3 -m engine.build episodes/<slug>.json --check` → look at `out/<slug>/check.jpg`. Fix overlaps (captions sit at
  y≈1440; keep faces away from there), anything off-screen, or unreadable text. Repeat until it looks right.
- `python3 -m engine.build episodes/<slug>.json` → `out/<slug>/video.mp4`, `thumbnail.jpg`, `post.json`.
- Pull 3 frames from the final video with ffmpeg and look at them before posting.

## 4. Post
Follow `POSTING.md` exactly (YouTube Studio in the owner's built-in browser, scheduled one per day).

## 5. Record and save
- Append to `episodes/log.json`: date, slug, title, story_type, premise (one line), creature, setting, twist, post links.
- Commit `episodes/` and any engine changes (never commit `out/` or `models/`). Push to the default branch.
- Finish with a short summary: the 7 titles and the day/time each goes public (or what didn't post and why).
