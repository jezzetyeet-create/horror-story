"""Build the Shorts Hub data files from episodes/log.json + episodes/stats.json.
    python3 tools/hub_data.py <outdir>   -> shorts.json, comments.json, notes.json
"""
import json, re, sys, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = sys.argv[1] if len(sys.argv) > 1 else "."
log = json.load(open(os.path.join(root, "episodes/log.json")))
stats = json.load(open(os.path.join(root, "episodes/stats.json")))
def vid(e):
    m = re.search(r"youtube\.com/shorts/([\w-]+)", str(e.get("posted", "")))
    return m.group(1) if m else None
rows = []
for e in log:
    v = vid(e); s = stats["videos"].get(v, {}) if v else {}
    posted = str(e.get("posted", ""))
    date = e.get("scheduled_for") or e.get("planned_for") or (e["date"] if "public" in posted.lower() and not e.get("scheduled_for") else None)
    if e["slug"].startswith("example-") and not e.get("scheduled_for"): date = e["date"]
    if not v: status = "Waiting to upload"
    elif s.get("views", 0) > 0 or (date and date <= stats["checked_at"][:10] and "public 20" in posted and "scheduled" not in posted): status = "Public"
    else: status = "Scheduled"
    if v and date and date < stats["checked_at"][:10]: status = "Public"
    title = json.load(open(os.path.join(root, "episodes", e["slug"] + ".json")))["post"]["youtube_title"].replace(" #shorts", "").replace(" #horror", "")
    rows.append({"date": date, "time": "6:00 PM", "title": title, "story": e["story_type"], "status": status,
                 "views": s.get("views"), "likes": s.get("likes"), "comments": s.get("comments"),
                 "stayed_pct": s.get("stayed_pct"), "subs": s.get("subs"),
                 "link": f"https://youtube.com/shorts/{v}" if v else None, "slug": e["slug"]})
rows.sort(key=lambda r: r["date"] or "9999")
titles = {r["link"].rsplit("/", 1)[1]: r["title"] for r in rows if r["link"]}
comments = [{"video": titles.get(c["video_id"], c["video_id"]), "author": c["author"], "text": c["text"], "seen": c["seen"]} for c in stats["comments"]]
notes = []
for line in open(os.path.join(root, "STRATEGY.md")):
    if re.match(r"^\d{4}-\d\d-\d\d", line):
        parts = [p.strip() for p in line.split("|")]
        notes.append({"date": parts[0][:10], "backlog_days": parts[1] if len(parts) > 1 else "", "note": " | ".join(parts[2:])})
for name, data in (("shorts", rows), ("comments", comments), ("notes", notes)):
    with open(os.path.join(out, name + ".json"), "w") as f: json.dump(data, f, indent=1, ensure_ascii=False)
print(len(rows), "shorts,", len(comments), "comments,", len(notes), "notes")
