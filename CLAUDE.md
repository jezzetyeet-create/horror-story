# Horror Shorts: daily run instructions

This repo runs once a DAY and makes `config.json → batch_size` (now 1) new complete, animated,
~1-minute horror stories and schedules them on YouTube into the next free release slots (see POSTING.md).
The owner's Claude usage is limited and shared with other work: be efficient, skip work that isn't needed, and never
make more than batch_size videos in one run.
Each scheduled run starts in a fresh session. Follow these steps in order.

## 0. Setup check
- Run `bash setup.sh` if `models/kokoro-v1.0.onnx` is missing (the environment setup script normally does this).
- Read `config.json` and `episodes/log.json` (every story already made: titles, premises, monsters, settings).

## 0b. Check YouTube first (cheap, before making anything)
Follow POSTING.md → "Slots" (uses episodes/log.json, no browser). If `config.json → max_backlog_days` or more days ahead are already filled,
make NOTHING this run: just do step 6 (optimize) and finish. If the computer/browser can't be reached, still build.

## 0c. Use stories already written
Any `episodes/*.json` that has no entry in `episodes/log.json` is a story written earlier and not built yet.
Build those first (they count toward batch_size) before writing new ones.
Also any log entry with `"posted": false` was built but not uploaded: rebuild it (out/ is not kept) and upload it first
into the earliest empty slot, then update its log entry. Waiting uploads do NOT count toward batch_size: upload all of
them (as many as YouTube allows today) and still make batch_size new ones.

## 1. NEW FORMAT (owner, Dec 20: horror views are low; switch to educational "What would happen if...")
Every new video is a `scenario`: "What would happen if you/a man ...?" told step by step with REAL, checkable facts
(web-search first, cite nothing false, no named private individuals), in the style of popular "what if" explainer
channels (e.g. Zack D. Films): big curious hook in the first sentence, escalating stages with numbers (timeline cards:
hour 1, hour 6, day 2...), a surprising fact near the end, a clear final answer. Take the structure and pacing, never
copy another channel's wording, titles or visuals. Owner shared a Zack D. Films Short titled "How Ants Build Nests With Baby Silk 😮": short, surprising "How/Why" nature and animal facts also fit; mix them with "What would happen if" (about 1 in 2), always real, checkable facts, emoji at the end of the title is fine. Topics: animals/nature/body/science/space/food/extreme-experiment questions
(e.g. 1,000 hot dogs, never blinking, no gravity for a day). Creepy twist is optional, never gore.
- Use `timeline` scenes (opts: label, step, ticks, stat, stat_note, color) + `face`/`end`; jumpscare only if a twist fits.
- Reference: `episodes/what-if-no-sleep.json`. `story_type: "scenario"`, title "What Would Happen If ...? #shorts".
- Keep the other rules: one complete video, voice at 0.15 s, 110-150 words, 45-60 s, no repeats of topics in log.json,
  `post` filled in. Today's single Windsor upload goes to the NEW-format video (earliest empty slot); if it isn't ready, upload the earliest waiting horror video instead. Waiting horror videos follow one per day after new ones. Write no new horror.
- Compare views/stayed % of the new format against horror in step 6 and tell the owner.

### Style guide from the owner's study of Zack D. Films (Dec 20, weaver-ants Short, ~25K likes)
Animated, captioned, one clear problem -> solution story. Beats for a "How/Why" Short:
1. Problem with a close-up and a 2-3 word caption ("can't make silk").
2. The mechanism step by step, one simple animated action per beat (ants line up and pull leaves together).
3. The surprising "tool" reveal with a cutaway/diagram (a larva's silk gland).
4. How it works in one plain image ("like glue").
5. The result, then end. Short sentences, a fact per line, curiosity title + emoji ("How Ants Build Nests With Baby Silk").
Also mix in "What would happen if you ate 1,000 bananas"-type scenarios and plain "stories like that".
Engine: horror scenes (rooms, creatures) don't fit; add NEW simple scene kinds in `engine/` as needed (animals/objects
close-ups, cutaway diagram, step-by-step timeline) and keep old ones working. No jumpscare, no horror music/sfx.
Weight: ~50% How/Why nature facts, ~50% What-would-happen-if.


## 1c. FAST FORMAT RULES (owner, Dec 23: the slow card style was "boring, slow, monotone"; USE THIS NOW)
Research basis: Shorts of 15-30 s retain best; cut or change visuals every 2-4 s; hook in the first 2 s with the payoff/stakes
(never a slow intro); big word-by-word captions; end by looping back to the hook. Do NOT use `timeline` cards or `am_onyx` any more.
- Use `pop` scenes (glossy cartoon, see `episodes/what-if-no-water.json` and `what-if-42-bananas-v3.json`) + `pop_end`.
- Voice `am_puck`, `speed` 1.22, `pitch` 1.1, `music: "groove"` (new pop-electronic track with voice ducking; owner asked for better music Dec 23), every scene `gap` 0.05.
- 55-80 words total, 8-10 scenes, each scene ONE short line (6-12 words, ~2-3 s) with a new picture/big text/counter. Total 20-30 s.
- Line 1 is the hook: the surprising result or big number, an exclamation. No "In this video". Energetic, exclamation marks, short words.
- Spell numbers as words in `text`; show the digits in `big`/`counter`. Avoid words TTS says oddly; re-read each line aloud-style.
- Facts stay real and checkable (web-search first). Never claim more than the source says.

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
Follow `POSTING.md` → "Cloud upload (default)". Scheduled runs are cloud-only: never use the owner's computer.

## 5. Record and save
- Append to `episodes/log.json`: date, slug, title, story_type, premise (one line), creature, setting, twist, post links.
- Commit `episodes/` and any engine changes (never commit `out/` or `models/`). Push to the default branch.
- Finish with a short summary: titles and the day/time each goes public (or what didn't post and why).

## 6. Optimize and refresh the hub (every run, keep it short)
CLOUD RUNS: get numbers through Windsor (POSTING.md → "Views"), never through the browser. Skip any item below that
only YouTube Studio can give.
- In YouTube Studio → Content → Shorts, read views and comments for this program's Shorts (only ones in log.json).
  For each PUBLIC one, open `studio.youtube.com/video/<id>/analytics/tab-overview/period-default` (views, likes,
  "Stayed to watch" %, subscribers, watch hours) and `studio.youtube.com/video/<id>/comments` (new comment text).
  Save them in `episodes/stats.json` (`videos[<id>]` and `comments`; skip empty comments). Never reply to, like or
  delete comments.
- Append one line per run to `STRATEGY.md`: `date | backlog days | views/stayed% of recent Shorts | what did best | changes`.
- Lean future stories toward what gets views AND what keeps viewers (stayed %), and toward what comments ask for
  (story_type, setting, hook style, title style), still following the rules.
- Refresh the owner's hub (Artifact "Marco Shorts Hub", URL in `config.json → hub_url`):
  1. In `episodes/stats.json` also append one `history` point per public Short (`{at, video_id, views, likes, comments,
     stayed_pct}`) and update `channel` (total subscribers from Studio → Analytics, `views_48h`).
  2. In `episodes/hub_notes.json`: append ONE `activity` line saying in plain words what this run did (made X, scheduled
     Y for <dates>, what failed); set `next_action`; rewrite `tips` and `pace` from the latest numbers. Each tip has
     `status`: "Doing it", "Measuring", or "Waiting for your OK". A change to how videos are made or how often they
     are released that the owner hasn't approved stays "Waiting for your OK" and is NOT applied.
  3. `python3 tools/hub_data.py <dir>` → `<dir>/hub.json`. Upload it to the hub (Artifact tool, `asset: true`,
     `url` = hub_url), then ArtifactData `update` `datasets/hub` (read it first, pass its version):
     `source.url` = the new `/_blob/<id>`, `updated: {at: <now ISO>, by: "Daily horror Shorts run"}`.
     Don't touch `files/index.html` unless the owner asks for a page change.
- Release pace (`config.json → per_day`, start 1): the OWNER decides. Never raise it yourself; put the advice in the
  hub's `pace` list and the summary. Recommend 2 only when the backlog is at least 7 days AND the recent
  Shorts average is not falling; add 18:00 and 12:00 slots. Lower back to 1 if the backlog drops under 3 days.
  Note any change in STRATEGY.md and tell the owner in the summary.
- YouTube allows only a few uploads per day on this channel until it is phone-verified: upload at most what is
  accepted, keep the rest as `"posted": false` with `planned_for`, and always tell the owner (push notification).

## 1d. OWNER FEEDBACK Dec 25 (applies to every future run)
The OpenArt still-image + camera-push test was called "a slideshow" with a "monotone AI narrator with no soul". Never make that
again. Read STYLE_RESEARCH.md before changing how videos are made. Do not spend OpenArt/vidIQ credits on new video tests unless the
owner asks; the daily run keeps using the existing engine until the owner approves a new style.
