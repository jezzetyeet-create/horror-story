# Quobble daily run (cloud only, no owner computer)

This branch (`quobble` in jezzetyeet-create/horror-story) holds the Quobble Shorts program. It shares the repo with the
horror channel but nothing else: **never touch the `main` or `media` branches or any horror file, and never touch the
Marco channel (Windsor account 132876) or any video this program did not upload.**

Quobble = YouTube channel @Quobble, id UCnbEr70TFLkQG2nh9tN0Gqg, Windsor connector `youtube`, account **201554**.

## Every run
1. Work in a fresh folder: `git clone --depth 1 -b quobble https://github.com/jezzetyeet-create/horror-story /home/claude/quobble`
   then `bash engine/setup.sh /home/claude/q` (installs three.js, the voice model and copies the engine into /home/claude/q).
2. Read `STYLE.md` (what makes a Quobble Short work) and `stories/log.json` (everything already made). Pick a story that is
   NOT in the log: the next idea in STYLE.md's list, or a new one in the same mold.
3. Build the video in /home/claude/q following STYLE.md's pipeline: `story.json` -> `narrate.py` -> `tail.js` modeled on
   `example_lastwords_tail.js` -> stills check (fix dark/blocked/empty shots) -> render in batches under 10 minutes ->
   `music.py` -> `finish.sh`. Look at 6-8 frames of the finished file before posting.
4. Public link: push the FULL-quality file to the `quobble-media` branch (force-push, only today's file):
   ```
   rm -rf /tmp/qm && mkdir /tmp/qm && cd /tmp/qm && git init -q -b quobble-media
   cp "/home/claude/q/<Title> - Quobble.mp4" <slug>.mp4
   git add -A && git commit -qm "<slug>" && git remote add origin https://github.com/jezzetyeet-create/horror-story
   git push -f origin quobble-media
   ```
   URL: `https://raw.githubusercontent.com/jezzetyeet-create/horror-story/quobble-media/<slug>.mp4`; check it returns 200
   (`curl -sI`). If the file is over 95 MB, re-encode with `-crf 24` first (GitHub's limit is 100 MB).
5. Upload with Windsor: `execute_action`, connector `youtube`, account `201554`, action `upload_video`, params:
   `video_url`, `title` = the hook title from STYLE.md (the rule itself + one emoji, under 60 chars, e.g. "Your screen
   time becomes your age 📱"), `description` (the comment question from the story, blank line, a one-line hook,
   blank line, "Follow for a new world every day 🌍", blank line, "#shorts #inthisworld #storytime"),
   `tags` ["shorts","in this world","storytime","animation","what if","story"] plus 1-2 words from the rule (e.g.
   "screen time"); never "kids". `category_id` "1", **`made_for_kids` false**
   (owner, Dec 15: not made for kids, so comments and reach are not limited), `privacy_status` "public". If Windsor says rate-limited or fails, wait 1 minute and retry ONCE;
   if it still fails, log `"posted": false` (the next run uploads that video first) and tell the owner.
6. Add the entry to `stories/log.json` (date, slug, title, premise, tone (funny|shocking|emotional), length_s, video_id, url, posted) and commit + push to the
   `quobble` branch with `git -c push.negotiate=true push origin quobble`.
7. Message the owner (SendUserMessage): title, link, one line about the story. If anything failed, say exactly what.

## Never
- Never use the word Roblox or Roblox branding; never real people; never repeat a story in the log.
- Never touch Marco (account 132876), the horror branches, or any video not in `stories/log.json`.
