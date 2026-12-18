# Quobble style and pipeline

Quobble (@Quobble, channel id UCnbEr70TFLkQG2nh9tN0Gqg) is a YouTube channel of vertical "In this world..." story Shorts.

## New direction (owner, Dec 18): teen "In this world"
The first five Shorts (sad, kid-style, 32-43 s, one-word titles, "kids story" tag) got 0-4 views each. The owner asked to
change direction. From now on:
- **Audience: teens and young adults (13-24), not kids.** Videos stay marked "not made for kids". Never use "kids" in
  tags, titles or descriptions.
- **Rules about everyday teen life:** phones, screen time, school, tests, crushes, best friends, siblings, parents,
  money, social media, followers, group chats, sleep, being popular. The rule must be instantly relatable and have
  stakes ("In this world, your screen time becomes your age").
- **Length 20-30 s** (about 80-110 narrated words). Shorter means more people finish it, and finishing is what YouTube
  rewards most. Never pad.
- **Mix the ending:** rotate funny twist -> shocking twist -> emotional twist. Look at the last entry in
  `stories/log.json` (`tone` field) and never use the same tone twice in a row.
- **Loop ending:** the last line should lead back into the first line or first image, so the video replays naturally.
- **Comment question:** the last phrase or a final pop text asks viewers something they'll answer in one word or
  number ("What would your number be?", "Would you press it?"). Also put the question in the description.
- **Hook title:** the rule itself as the title, under 60 characters, plus one emoji. Examples: "Your screen time becomes
  your age 📱", "Everyone can hear your thoughts except your crush 💭". Never one or two words.

## What still applies (fast-cut craft)
- **Hook in the first second:** the rule appears on screen immediately as a big graphic (a sign, a counter, a giant
  object, a red no-symbol) with the pop text stating the rule.
- **Narrator never stops:** about 4 words per second, first person ("I", "my best friend"), no pauses longer than a breath.
- **Cut every ~1 second:** constant new angles (extreme close-ups, POV, over-the-shoulder, quick wides). No shot longer
  than about 1.5 s. The camera always moves.
- **Overlays and effects everywhere:** emoji stickers, colorful pop words, an on-screen counter or meter tied to the rule,
  flash, glow, dust, shake, expressive faces.
- **Story shape (compressed):** rule (0-2 s) -> what it means for me (2-8 s) -> the problem gets worse (8-18 s) ->
  twist (18-25 s) -> looping last line + question.
- **Captions:** one word at a time, white with a dark outline, centered just below middle; a character's spoken words in green.
- Keep it clean: no gore, no swearing, nothing sexual, crushes stay innocent. Never use the word Roblox, Roblox branding,
  or real people.

## Story ideas not yet made (teen)
- Screen Time 📱: your daily screen time is added to your age; my little brother is 12 but his number says 31. Twist: Mom's says 9; she never had a phone because she was always watching us.
- Thoughts 💭: everyone hears your thoughts except your crush; I spend all year thinking how much I like her. Twist (funny): she can't hear mine because she's deaf to everyone's... she's been reading lips, and she's been staring at mine the whole time.
- Followers 👥: if you lose all your followers you vanish; mine drop to 1. Twist: the last follower is my grandma's account, and she follows me from 400 accounts.
- Test Scores 📝: your test score shows above your head forever; I got a 12. Twist (funny): the teacher's number is 3.
- Group Chat 💬: whatever you type in the group chat really happens; someone types "everyone forgets Jake". I'm Jake.
- Battery 🔋: your phone battery is your energy; at 0% you fall asleep anywhere. Twist: my best friend charges me with her last 10%.
- Price Tags 🏷️: everyone has a price tag showing what they'd sell out their friends for; my best friend's says "not for sale".
- Volume 🔊: you're only allowed to say 1,000 words a day; my sister saved hers all year for one sentence.
- Swap 🔄: once a year you swap bodies with a random person; this year I got my teacher.
- Bedtime 🌙: whoever falls asleep last in the house has to fight what's under the beds.
Invent new ones in the same mold once these run out. Always check the story log first so nothing repeats.

## Production pipeline (cloud workspace)
Scripts are in this branch's `engine/` folder.
1. **Setup:** `bash engine/setup.sh /home/claude/q` (installs three.js, kokoro-onnx, downloads the voice model from GitHub, copies the scripts). Work in /home/claude/q.
2. **Story:** write `story.json`: `{"title":"...","emoji":"...","beats":{"tension":<phrase idx>,"ending":<phrase idx>},"phrases":[{"v":"N","p":"..."},{"v":"C","p":"..."}]}`. "N" is the narrator, "C" a character's spoken line (said word by word). Aim for 80-110 words; if narration runs over 30 s, cut words.
3. **Narration:** `python3 narrate.py story.json` -> `voice.wav`, `timing.json`. This is the chosen voice ("Voice 2 - extra high guy": am_michael pitched and sped up by 1.42). Never slow the voice down to fill time.
4. **Scenes:** write `tail.js` for this story, modeled closely on `example_lastwords_tail.js` and the latest story in `stories/` (e.g. `stories/lie-counter/tail.js`, which has numbers over heads with `tag()`, camera helpers `orb()`/`on()`, a clock prop, stone/poof effects). `engine_head.html` provides the world: backyard party house (x=0), school with courtyard (SX=150), blocky kids (`kid({...})`, moods: smile grin laugh sad cry angry scared shout determined sleep), dogs, a hamster, `box()`, `tree()`, `grass()`, `setSun()`. Teen characters: use scale 1.0-1.1 for teens, 0.7-0.8 for younger siblings. Add new sets far from the others. About 1 shot per second; every shot moves the camera. Then `cat engine_head.html tail.js > story.html`.
5. **Check stills:** `PAGE=story.html python3 render.py stills t1 t2 ...` -> `fs_<t>.jpg`; look at a contact sheet of every shot and fix dark, blocked or empty shots, and pop texts that cover faces or captions, before rendering.
6. **Render:** `PAGE=story.html PRE=s_ python3 render.py shots 0 1 2 ...` in batches that finish under 10 minutes (about 0.4 s per frame); two batches can run in parallel. It also writes `durs.json`.
7. **Music + finish:** `python3 music.py story.json`, then `bash finish.sh s_ "<Short name>"` -> full-quality `<Short name> - Quobble.mp4`. Pull 6-8 frames from the full file and look at them.
