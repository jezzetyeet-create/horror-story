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

## Weekly batch
Each run makes **7 episodes** and schedules them to go public one per day at `config.json → publish_time_local`
(timezone `config.json → timezone`). Start on the day after the LATEST `scheduled_for` date in `episodes/log.json`,
or tomorrow if that is later, so batches never overlap or leave gaps. Record each episode's `scheduled_for` date. Scheduled videos stay private until their time,
so the owner can watch or delete them in YouTube Studio during the week.

## Step 1: put the videos at public links
Videos go on the `media` branch (force-pushed, holds only this week's files) so they have public URLs:
```
rm -rf /tmp/media && mkdir /tmp/media && cd /tmp/media && git init -q -b media
cp <repo>/out/<slug>/video.mp4 <slug>.mp4      # for each of the 7
git add -A && git commit -qm "This week's videos" && git remote add origin https://github.com/jezzetyeet-create/horror-story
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
   (Setting the hidden `input[type=file]` and firing `change` does NOT work.) Screenshot: the Details page should show
   "Upload complete" / "Saved as private".
3. Title: `find` "Add a title" textbox → triple_click, ctrl+a, type `post.youtube_title`.
4. Description: click the "Tell viewers about your video" textbox, type `post.description` + hashtags.
5. Audience: `find` "No, it's not made for kids" and click it; zoom to confirm the radio is selected (if not, click the
   radio circle itself by coordinate). This is required: never mark these videos as made for kids.
6. Click **Next** three times (Video elements → Checks → Visibility). Checks should say "No issues found".
7. Visibility: open **Schedule**, set the date and time for this episode (one per day, see above), then **Schedule**.
   For a test upload choose **Private** and **Save** instead.
8. Confirm in Content → **Shorts** tab that the video appears once with the right visibility / scheduled time.
   Record the video URL (Studio shows it under "Video link") in `episodes/log.json`.

## Not set up yet
Instagram, TikTok, Facebook: not connected. Ask the owner before adding them.
