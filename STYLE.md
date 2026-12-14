# Quobble style and pipeline

Quobble (@Quobble, channel id UCnbEr70TFLkQG2nh9tN0Gqg) is a YouTube channel of vertical story Shorts for kids, inspired by @Gneef. The audience has a short attention span: if a viewer could skip in the first 2 seconds, the video failed. Never make a slow, calm video.

## What the hits do (studied from Gneef's top Shorts, e.g. 'Sorry' 20M, 'Tangled' 18M)
- **Hook in the first second:** the world's rule appears on screen immediately, with real stakes ("never say sorry", "if you cut your hair, you die"). Show the rule as a big graphic: a sign, a giant object, a glowing counter, a red no-symbol.
- **Narrator never stops:** about 4 words per second, no pauses longer than a breath. First-person ("I", "my little brother"), emotional, storytelling tone.
- **Cut every ~1 second:** constant new angles: extreme close-ups of faces and objects, POV, over-the-shoulder, quick wides. No shot held longer than about 1.5 s. The camera is always moving.
- **Overlays and effects everywhere:** emoji stickers that pop in, colorful pop words ("WAKE UP!"), an on-screen counter or meter tied to the rule, VFX (flash, glow, dust, fire, shake), expressive faces (cry, shout, scared, laugh).
- **Story shape:** strange rule -> what it means for the narrator -> growing-up montage -> family/emotional conflict -> sacrifice or twist -> a last line that lands, then a fade to white.
- **Captivating stories (the user rejected 'Pets' as boring):** the rule must cost something huge (your voice, your memories, years of life, someone you love); a family member or best friend at the center; a mystery the viewer wants answered within 5 seconds; a twist that recolors everything before it. Keep it kid-appropriate: danger and sadness are fine, gore is not.
- **Length:** about 30-40 s for now (the user wants about 60 s once the channel is monetized).
- **Captions:** one word at a time, white with a dark outline, centered just below middle; a character's spoken words in green.
- **Title:** one or two words plus an emoji ("Last Words 🗣️"). Never use the word Roblox, Roblox branding, or real people.

## Story ideas not yet made
The Rewind ⏪ (one family rewind button, Mom used it the day I was born), Reflection 🪞 (your reflection is a real person; it writes HELP; twist: I'm the reflection), Wish Cake 🎂 (wishes cost a memory; Grandpa's last wish was for me to remember him), Levels ⭐ (kindness level over your head; the popular girl's 99 was mine), Lie Counter 🤥 (Mom's 0 became 1 after "everything's going to be okay"; it was a promise), Price Tags 🏷️, Shadows 👤, Heartbeats ❤️, Bedtime 🌙, Swap 🔄. Invent new ones in the same mold once these run out. Always check the story log first so nothing repeats.

## Production pipeline (cloud workspace)
Scripts are in this branch's `engine/` folder.
1. **Setup:** `bash engine/setup.sh /home/claude/q` (installs three.js, kokoro-onnx, downloads the voice model from GitHub, copies the scripts). Work in /home/claude/q.
2. **Story:** write `story.json`: `{"title":"...","emoji":"...","beats":{"tension":<phrase idx>,"ending":<phrase idx>},"phrases":[{"v":"N","p":"..."},{"v":"C","p":"..."}]}`. "N" is the narrator, "C" a character's spoken line (said word by word). Aim for 120-160 words.
3. **Narration:** `python3 narrate.py story.json` -> `voice.wav`, `timing.json`. This is the chosen voice ("Voice 2 - extra high guy": am_michael pitched and sped up by 1.42). Never slow the voice down to fill time.
4. **Scenes:** write `tail.js` for this story, modeled closely on `example_lastwords_tail.js` (read it first: it shows the shot list `sh(startTime, t=>{...})` tied to phrase and word times, stickers, popText, the counter, glow, tint, flash, night/day/dawn modes, fire and smoke, a close-up prop stage, and how characters are posed and parked). `engine_head.html` provides the world: backyard party house (x=0), school with courtyard (SX=150), blocky kids (`kid({...})`, moods: smile grin laugh sad cry angry scared shout determined sleep), dogs, a hamster, `box()`, `tree()`, `grass()`, `setSun()`. Add new sets far from the others (e.g. x=-150 home, x=-300 bedroom, x=300 prop stage in the example). About 1 shot per second; every shot moves the camera. Then `cat engine_head.html tail.js > story.html`.
5. **Check stills:** `PAGE=story.html python3 render.py stills t1 t2 ...` -> `fs_<t>.jpg`; look at 8-12 of them (contact sheet) and fix dark, blocked or empty shots before rendering. Night shots need the key light (`nightMode` sets it).
6. **Render:** `PAGE=story.html PRE=s_ python3 render.py shots 0 1 2 ...` in batches that finish under 10 minutes (about 0.4 s per frame; ~17 shots per batch). It also writes `durs.json`.
7. **Music + finish:** `python3 music.py story.json`, then `bash finish.sh s_ "<Title>"` -> full-quality `<Title> - Quobble.mp4` and an upload copy `/home/claude/<Title>.mp4` under 3.8 MB. Pull 6-8 frames from the full file and look at them.

