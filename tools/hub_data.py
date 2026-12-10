"""Build the Shorts Hub data file from episodes/log.json, stats.json, hub_notes.json and STRATEGY.md.
    python3 tools/hub_data.py <outdir>   -> <outdir>/hub.json (one file; the hub's single dataset)
"""
import json, re, sys, os, datetime
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = sys.argv[1] if len(sys.argv) > 1 else "."
J = lambda p: json.load(open(os.path.join(root, p)))
log, stats, notes = J("episodes/log.json"), J("episodes/stats.json"), J("episodes/hub_notes.json")
today = stats["checked_at"][:10]
def vid(e):
    m = re.search(r"youtube\.com/shorts/([\w-]+)", str(e.get("posted", "")) + " " + str(e.get("youtube", "")))
    return m.group(1) if m else None
shorts = []
for e in log:
    v = vid(e); s = stats["videos"].get(v, {}) if v else {}
    date = e.get("scheduled_for") or e.get("planned_for") or e["date"]
    status = "Waiting to upload" if not v else ("Public" if date < today or s.get("views") else "Scheduled")
    title = J(f"episodes/{e['slug']}.json")["post"]["youtube_title"].replace(" #shorts", "").replace(" #horror", "")
    shorts.append({"slug": e["slug"], "date": date, "time": "6:00 PM", "title": title, "story": e["story_type"], "status": status,
                   "views": s.get("views"), "likes": s.get("likes"), "comments": s.get("comments"),
                   "stayed_pct": s.get("stayed_pct"), "avg_pct_viewed": s.get("avg_pct_viewed"), "subs": s.get("subs"),
                   "link": f"https://youtube.com/shorts/{v}" if v else None, "video_id": v})
shorts.sort(key=lambda r: r["date"])
titles = {r["video_id"]: r["title"] for r in shorts if r["video_id"]}
comments = [{"video": titles.get(c["video_id"], c["video_id"]), "author": c["author"], "text": c["text"], "seen": c["seen"]} for c in stats["comments"]]
history = [{"at": h["at"], "title": titles.get(h["video_id"], h["video_id"]), "views": h["views"]} for h in stats.get("history", [])]
runs = []
for line in open(os.path.join(root, "STRATEGY.md")):
    if re.match(r"^\d{4}-\d\d-\d\d", line):
        p = [x.strip() for x in line.split("|")]
        runs.append({"date": p[0][:10], "backlog": p[1] if len(p) > 1 else "", "note": " | ".join(p[2:])})
hub = {"generated_at": datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"), "stats_checked_at": stats["checked_at"],
       "channel": [stats.get("channel", {})], "shorts": shorts, "comments": comments, "history": history, "runs": runs,
       "activity": notes["activity"], "tips": notes["tips"], "pace": notes["pace"], "next_action": notes.get("next_action", "")}
json.dump(hub, open(os.path.join(out, "hub.json"), "w"), indent=1, ensure_ascii=False)
print(len(shorts), "shorts,", len(comments), "comments,", len(history), "history points")
