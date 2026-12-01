# Posting (YouTube Shorts through YouTube Studio)

Posting uses YouTube Studio in the Claude desktop app's **built-in browser** on the owner's computer
(tools `mcp__remote-devices__Claude_Browser__*`). The browser is already signed in to the channel
**Marco** (channel id `UC_OeFkBNqnGRahRYZA2IVCw`). Windsor.ai is NOT used: its YouTube upload failed every time.

If the built-in browser can't be reached (computer off / app closed) or YouTube asks for a sign-in: build and save the
videos anyway, push them to the `media` branch, record them in `episodes/log.json` as `"posted": false`, and finish by
telling the owner what is waiting. Never type passwords; the owner signs in themselves.

## HARD RULE: never touch the owner's old videos
The channel has old videos and drafts from 2017–2019 (Roblox recordings, "My pain your healing", etc.). NEVER open,
edit, publish, schedule, change the visibility of, or delete ANY video or draft that this program did not upload.
Only touch a video you just uploaded in this same run (its title matches an episode in `episodes/log.json` and it was
created today). Never use bulk actions or "select all" in Content. If unsure whether a video is ours, leave it alone.

## Check the schedule (do this at the start of every run)
1. Open `https://studio.youtube.com` → Content → **Shorts** tab. Read (get_page_text) every row's title, visibility
   and scheduled date. Only rows whose title matches an entry in `episodes/log.json` are ours; ignore everything else.
2. A release slot = a day (America/Havana) and a time from `config.json → slots` (first `per_day` of them).
   A slot is FILLED if one of our Shorts is scheduled or was published in it. Count consecutive filled days from
   tomorrow = backlog days.
3. Schedule each new video into the earliest EMPTY future slot. Never put two videos in one slot. Never leave today's
   slot empty if it is still at least 1 hour away.
4. Record each episode's `scheduled_for` (date + time) in `episodes/log.json`.

## Step 1: put the videos at public links
Videos go on the `media` branch (force-pushed, holds only this week's files) so they have public URLs:
```
rm -rf /tmp/media && mkdir /tmp/media && cd /tmp/media && git init -q -b media
# GitHub rejects files over 100 MB and the raw renders can exceed it (film grain), so re-encode an upload copy:
ffmpeg -i <repo>/out/<slug>/video.mp4 -c:v libx264 -preset veryfast -crf 24 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a copy -movflags +faststart <slug>.mp4   # for each video in this run
git add -A && git commit -qm "This run's videos" && git remote add origin https://github.com/jezzetyeet-create/horror-story
git push -f origin media
```
URL: `https://raw.githubusercontent.com/jezzetyeet-create/horror-story/media/<slug>.mp4` (check each returns 200).

## Step 2: upload one video (repeat for each)
1. `navigate` to `https://studio.youtube.com`, `find` "Upload videos", click it. The upload dialog opens.
2. Drop the file into the dialog with `javascript_tool` (a file picker can't be used; this works):
```js
const r = await fetch("<public url>");
const f = new File([await r.blob()], "<slug>.mp4", {type: "video/mp4"});
const dt = new DataTransfer(); dt.items.add(f);
const tgt = document.elementFromPoint(400, 400);
for (const t of ['dragenter','dragover','drop']) tgt.dispatchEvent(new DragEvent(t, {bubbles: true, cancelable: true, dataTransfer: dt}));
```
   (Setting the hidden `input[type=file]` and firing `change` does NOT work.) If the drop does nothing (seen on 2026-11-30,
   e.g. while the browser pane is hidden), hand the file to the picker's own handler instead; this worked for all 7 uploads:
   `await document.querySelector('ytcp-uploads-file-picker').polymerController.onFilesSelected([f], true)`.
   Reload Studio before each upload so the dialog starts fresh. Screenshot: the Details page should show
   "Upload complete" / "Saved as private".
3. Title: `find` "Add a title" textbox → triple_click, ctrl+a, type `post.youtube_title`.
4. Description: click the "Tell viewers about your video" textbox, type `post.description` + hashtags.
5. Audience: `find` "No, it's not made for kids" and click it; zoom to confirm the radio is selected (if not, click the
   radio circle itself by coordinate). This is required: never mark these videos as made for kids.
6. Click **Next** three times (Video elements → Checks → Visibility). Checks should say "No issues found".
7. Visibility: open **Schedule**, set the date and time of the slot chosen above, then **Schedule**.
   Time zone: Studio has no Havana entry; pick "(GMT-05:00) Local Time" (Havana is GMT-5 in winter; check this again
   once Cuba switches to daylight time in March, when Havana is GMT-4). Typing into the time box doesn't stick: open the
   time list, scroll it with the mouse wheel to the slot time and click it, then zoom to confirm the date, time and zone.
   For a test upload choose **Private** and **Save** instead.
8. Confirm in Content → **Shorts** tab that the video appears once with the right visibility / scheduled time.
   Record the video URL (Studio shows it under "Video link") in `episodes/log.json`.

## Daily upload limit
On 2026-11-30 the 3rd upload of the day failed with "Daily upload limit reached" (unverified channel). If it appears,
close the dialog, log the rest as `"posted": false`, and tell the owner they can lift it by verifying the channel
("Verify" link in the upload dialog). Also: the browser pane may be tiny; `resize_window` 1280x900 first, and click the
title/description boxes by coordinate (ref clicks can miss), then confirm both texts with javascript before Next.

## Not set up yet
Instagram, TikTok, Facebook: not connected. Ask the owner before adding them.
