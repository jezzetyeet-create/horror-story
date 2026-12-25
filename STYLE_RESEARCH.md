# Style research (Dec 25, 2026) - owner feedback + what the top channels do

## Owner feedback on the OpenArt pilot (Dec 25)
"Animations look better but it is basically a slideshow. Narrator is AI and monotone, no soul. Never make something like that again."
Hiccup story was liked. Owner wants research on real video/animation styles before any more tests.
What went wrong: 3 shots in 11 s, each a still image with a slow camera push (one weak event), plain-text TTS with no emotion tags,
no music, no sound effects.

## What the top channels actually do (vidIQ data + transcripts, sources in chat)
- Zack D. Films (30.1M subs, ~34 Shorts/week, avg 37 s): top Short "How Stitches Work" is semi-realistic 3D medical CGI, 32 s,
  ZERO hard cuts (continuous camera moves), no captions, friendly human-sounding male voice, loud foley synced to every action,
  ends on a natural resolution. Narration is calm and plain: ~70 words in 32 s (~2.2 words/s), one idea per sentence.
- Small breakouts ("What if your skeleton disappeared": 2.8M views on a 49K channel): 3D game-engine look, 5-7 cuts per 10 s,
  big captions + yellow counters, cartoon foley, light electronic beat, opens on the payoff image, ends on a punchline.
- Roblox story Shorts: one-sentence odd premise in first 7 s, 4-8 cuts per 10 s, SFX on every beat, karma/revenge or mild-spooky
  payoff, often NO dialogue (SFX + music only, so it works in any language), 20-68 Shorts/month. Audience guess: ages 7-14.
- Scripts: "What if" chains that escalate with a question at the end ("Or worse...?"), or a 10-beat story ending in a callback twist.

## How to avoid the slideshow look (sources: Dreamina/CapCut guides, Atlas Cloud tutorial)
- One concrete, observable event per shot ("one visible curl of steam rises"), one camera move, not mood adjectives.
- Shots ~1.7-4.7 s (avg ~3 s); about half should be cutaways that show the mechanism. 18-20 shots per 60 s.
- Cut on spoken words (word timestamps), not on a fixed clock. Whoosh + short whip blur on cuts.
- Short clips (4-6 s) beat long ones; a longer clip only gives problems more time.
- Style sentence repeated verbatim in every still prompt; cut characters out of the character sheet before using as reference.
- Music instrumental ~14 dB under voice; captions 2-7 words, silent-viewing friendly.

## Voice (ElevenLabs docs; vidIQ voiceover uses ElevenLabs voices and accepts audio tags in the script)
- Use v3/v4 audio tags: [excited] [whispers] [curious] [sarcastic] [gasps] [deadpan]; stack them; keep to voice/emotion.
- Ellipses add pauses/weight, CAPS add emphasis, dashes give short pauses (inconsistent). SSML breaks do NOT work on v3/v4.
- Write numbers and abbreviations as spoken words; short lines; contractions; generate in segments for complex reads.
- Trim long pauses before speeding up (Atlas: trim to 0.14-0.22 s then ~1.15x keeps it natural).
- Not found: hiring voice actors / human recording guidance. Owner may want a real human read for "soul" - test both.

## Rules for future runs
- Do NOT publish still-image + camera-push slideshows or flat plain-text TTS narration.
- Test before scaling: one clip, one voice line, compare, then build.

## "In this town / In this world..." Roblox story format (Dec 25, from Fliki blog, Virlo, Video Highlight summaries; vendor sources)
- Formula: line 1 states an impossible rule as normal ("In this town, the day before you die, your shadow disappears"), then life under
  the rule, then it turns personal ("except me"), then a twist that flips/echoes line 1. 4-6 lines, each under 12 words, one shot per line.
- Delivery: lively, slightly dramatic, first-person "like a kid telling a story to friends"; 3.5-4.7 words/s, no pause over 0.8 s.
- Visuals: blocky Roblox-style avatars, median shot 1.4-2.6 s, 10-15 shots per 30 s, hero in medium/close shot within 1.5 s.
- Length claims conflict: 30 s parts chained into 2-4 parts vs 56-180 s hits. Test both.
- Real animation route used by creators: build the scene in Roblox Studio (free) with Claude Code over MCP, record it, add captions + SFX.
  Needs a desktop app, so it cannot run in the cloud scheduled session. AI route: character reference + Kling 4.0 (~128 credits per 30 s on Fliki).
- Risks: templated repeated stories can hit YouTube's inauthentic-content policy; Roblox logo is restricted; Partner Program needs 1,000 subs + 10M Shorts views/90 days.
