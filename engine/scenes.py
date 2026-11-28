"""Scene renderers. Each takes (t, sc) -> (RGBA image, (zoom, (cx, cy))).
sc holds: kind, opts, lead, speech, dur, start, hero (dict), fx (list)."""
import math
from PIL import Image, ImageDraw, ImageFilter
from . import art as A
from .art import W, H

def _speech_frac(t, sc):
    return (t - sc["lead"]) / max(0.01, sc["speech"])

def _hero(sc, **over):
    h = dict(sc["hero"]); h.update(over); return A.person(**h)

def _creature(c, grin=0.0):
    return A.creature(c.get("kind", "tall"), round(grin*10)/10, c.get("outfit", 0), True, c.get("eye_color", "yellow"))

def _reveal(t, sc, at):
    if at is None: return 1.0
    return A.ease((_speech_frac(t, sc) - at) / (1.2/max(0.01, sc["speech"])))

def _eye_glow(img, cx, top, scale, strength, color=A.EYE):
    # creature sprite eyes are at (172,162) and (257,162) in a 430x1090 sprite
    pts = []
    for ex in (172, 257):
        x = cx + (ex-215)*scale; y = top + 162*scale; r = 40*scale
        pts.append((x-r, y-r, x+r, y+r))
    img.alpha_composite(A.glow(pts, max(6, int(22*scale)), color, strength))

def _place_creature(img, t, sc, c, cx, by, scale, reveal):
    if reveal <= 0: return
    eye_c = {"yellow": A.EYE, "red": A.RED_EYE}.get(c.get("eye_color", "yellow"), (240, 240, 255))
    grin = A.ease(_speech_frac(t, sc) - c.get("grin_at", 2.0)) if "grin_at" in c else c.get("grin", 0.0)
    spr = _creature(c, grin)
    if c.get("kind") == "crawler":
        A.paste(img, spr, cx, by, scale, reveal, flip=c.get("flip", False)); return
    if not A.blink(t, 2.6) and c.get("kind") != "faceless":
        _eye_glow(img, cx, by - spr.height*scale, scale, 0.85*reveal, eye_c)
    A.paste(img, spr, cx, by, scale, reveal)

# ---------------- exterior ----------------
def exterior(t, sc):
    o = sc["opts"]; place = o.get("place", "house"); red = o.get("red_sky", False)
    img = A.night_sky(sc["i"] + 1, True, red).copy()
    img.alpha_composite(A.trees(A.TREE_FAR, 1250, 12, 350, 600, 3 + sc["i"]))
    if place == "house":
        flick = 0.6 if ("flicker" in sc["fx"] and int(t*7) % 9 == 0) else 1.0
        img.alpha_composite(A.glow([(380, 1060, 700, 1220)], 50, A.GLOW, 0.35*flick))
        A.paste(img, A.house(1.0 if flick > 0.8 else 0.5), W/2, 1300)
    A.add_fog(img, t, 1080, 30, 2, 80)
    img.alpha_composite(A.trees(A.TREE_NEAR, 1450, 6, 650, 900, 4 + sc["i"], (230, 850)))
    if place == "road":
        d = ImageDraw.Draw(img)
        d.polygon([(380, 1250), (700, 1250), (1300, H), (-220, H)], fill=(30, 28, 36))
        for k in range(6):
            y0 = 1270 + k*k*22; d.rectangle([W/2-4-k*2, y0, W/2+4+k*2, y0+18+k*8], fill=(200, 190, 120))
        img.alpha_composite(A.glow([(160, 1380, 520, 1900), (560, 1380, 920, 1900)], 60, (255, 250, 210), 0.35))
    c = o.get("creature")
    if c:
        _place_creature(img, t, sc, c, c.get("x", 760), c.get("y", 1420), c.get("scale", 0.45), _reveal(t, sc, c.get("reveal_at")))
    hero = o.get("hero")
    if hero is not None:
        A.paste(img, _hero(sc, eyes=hero.get("eyes", "open"), view=hero.get("view", "front")), hero.get("x", 600), hero.get("y", 1300), hero.get("scale", 0.32))
    A.add_fog(img, t, 1250, 60)
    img.alpha_composite(A.trees(A.TREE_FRONT, 1750, 3, 1000, 1300, 5 + sc["i"], (80, 1000)))
    return img, (1.0 + 0.12*t/sc["dur"], (W/2, 1150))

# ---------------- room ----------------
def room(t, sc):
    o = sc["opts"]; kind = o.get("room", "living")
    img = A.interior(kind).copy()
    props = o.get("props", [])
    f = _speech_frac(t, sc)
    if "window" in props:
        d = ImageDraw.Draw(img)
        d.rectangle([90, 320, 470, 900], fill=(14, 12, 34)); d.rectangle([90, 320, 470, 900], outline=(70, 56, 90), width=14)
        d.line([(280, 320), (280, 900)], fill=(70, 56, 90), width=10); d.line([(90, 610), (470, 610)], fill=(70, 56, 90), width=10)
        wc = o.get("window_creature")
        if wc and _reveal(t, sc, wc.get("reveal_at", 0.4)) > 0:
            r = _reveal(t, sc, wc.get("reveal_at", 0.4))
            img.alpha_composite(A.glow([(165, 500, 215, 550), (235, 500, 285, 550)], 10, A.EYE, r))
            d.ellipse([170, 505, 210, 545], fill=A.rgba(A.EYE, int(255*r))); d.ellipse([240, 505, 280, 545], fill=A.rgba(A.EYE, int(255*r)))
    if "door" in props:
        dr = A.door(0, o.get("door_open", 0.0) if f > o.get("door_open_at", -1) else 0.0)
        img.alpha_composite(dr.resize((440, 811), Image.LANCZOS), (W-500 if "closet" in props else int(W/2-220), 690))
        if o.get("light_under_door"):
            img.alpha_composite(A.glow([(W/2-200, 1480, W/2+200, 1520)], 16, (190, 210, 255), 0.7))
    if "bed" in props:
        A.paste(img, A.bed(), 380, 1650, 1.0)
    if "closet" in props:
        op = A.ease((f - o.get("closet_open_at", 9))/0.3) * o.get("closet_open", 0.35)
        A.paste(img, A.closet(round(op*20)/20), 820 if "door" not in props else 300, 1500, 1.0)
        if op > 0.05:
            cx = 820 if "door" not in props else 300
            img.alpha_composite(A.glow([(cx-40, 820, cx-8, 852), (cx+8, 820, cx+40, 852)], 8, A.EYE, min(1, op*4)))
            d = ImageDraw.Draw(img); d.ellipse([cx-36, 824, cx-12, 848], fill=A.EYE); d.ellipse([cx+12, 824, cx+36, 848], fill=A.EYE)
    for p in o.get("people", []):
        spr = A.person(p.get("age", "adult"), p.get("skin", 1), p.get("hair", 1), p.get("shirt", 2),
                       p.get("eyes_after", p.get("eyes", "open")) if f > p.get("change_at", 9) else p.get("eyes", "open"),
                       p.get("look", 0), p.get("view", "front"))
        A.paste(img, spr, p.get("x", 300), p.get("y", 1600), p.get("scale", 1.0))
    hero = o.get("hero", {})
    if hero is not None:
        eyes = hero.get("eyes", "open")
        if f > hero.get("scared_at", 9): eyes = "scared"
        if eyes == "open" and A.blink(t, 2.9): eyes = "closed"
        spr = _hero(sc, eyes=eyes, look=hero.get("look", 0), view=hero.get("view", "front"))
        A.paste(img, spr, hero.get("x", 760), hero.get("y", 1620), hero.get("scale", 1.0))
    c = o.get("creature")
    if c:
        _place_creature(img, t, sc, c, c.get("x", 540), c.get("y", 1560), c.get("scale", 0.9), _reveal(t, sc, c.get("reveal_at", 0.5)))
    if kind in ("hallway", "basement") and "flicker" not in sc["fx"]:
        pass
    z0, z1 = o.get("zoom", (1.0, 1.08))
    return img, (z0 + (z1-z0)*t/sc["dur"], tuple(o.get("focus", (W/2, 1100))))

# ---------------- door close-up ----------------
def knock_times(sc):
    n = sc["opts"].get("knocks", 0)
    b = sc["lead"] + sc["speech"] + 0.15
    return [b + k*0.6 for k in range(n)]

def door(t, sc):
    o = sc["opts"]
    img = A.interior(o.get("room", "living")).copy()
    shake = 0
    for kt in knock_times(sc):
        if 0 <= t-kt < 0.18: shake = 16*math.sin((t-kt)*120)*(1-(t-kt)/0.18)
    sc_amt = A.ease((_speech_frac(t, sc) - o.get("scratch_at", 0.3))/0.5) if o.get("scratches") else 0
    img.alpha_composite(A.glow([(240, 1490, 840, 1560)], 20, (180, 200, 255), 0.6))
    img.alpha_composite(A.door(round(sc_amt*15)/15, 0, o.get("color", 0)), (int(W/2 - 320 + shake), 360))
    if o.get("clock"):
        clock(img, W/2, 230, o["clock"])
    d = ImageDraw.Draw(img)
    for j, kt in enumerate(knock_times(sc)):
        if 0 <= t-kt < 0.5:
            d.text((W/2 + 240 - j*40, 760 + j*230), "KNOCK", font=A.font(A.FONT_TITLE, 150), anchor="mm",
                   fill=(255, 240, 220), stroke_width=10, stroke_fill=(0, 0, 0))
    return img, (1.0 + 0.06*t/sc["dur"], (W/2, 1000))

def clock(img, x, y, text, color=(255, 70, 70)):
    d = ImageDraw.Draw(img); f = A.font(A.FONT_TITLE, 100)
    d.rounded_rectangle([x-170, y-70, x+170, y+70], radius=20, fill=(14, 10, 20), outline=(80, 70, 100), width=6)
    gl = Image.new("RGBA", img.size, (0, 0, 0, 0)); ImageDraw.Draw(gl).text((x, y), text, font=f, anchor="mm", fill=A.rgba(color))
    img.alpha_composite(gl.filter(ImageFilter.GaussianBlur(10))); d.text((x, y), text, font=f, anchor="mm", fill=color)

# ---------------- window (inside looking out) ----------------
def _window_frame():
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = (34, 26, 50)
    d.rectangle([0, 0, W, 300], fill=c); d.rectangle([0, 1620, W, H], fill=c)
    d.rectangle([0, 0, 110, H], fill=c); d.rectangle([W-110, 0, W, H], fill=c)
    d.rectangle([W/2-18, 300, W/2+18, 1620], fill=c); d.rectangle([110, 940, W-110, 976], fill=c)
    d.polygon([(110, 300), (300, 300), (190, 1000), (110, 1620)], fill=(90, 40, 60))
    d.polygon([(W-110, 300), (W-300, 300), (W-190, 1000), (W-110, 1620)], fill=(90, 40, 60))
    return im
_WF = None
def window(t, sc):
    global _WF
    o = sc["opts"]
    img = A.night_sky(sc["i"]+3, True, o.get("red_sky", False)).copy()
    img.alpha_composite(A.trees(A.TREE_FAR, 1250, 12, 350, 600, 7))
    d = ImageDraw.Draw(img); d.rectangle([0, 1380, W, H], fill=(40, 30, 34))
    c = o.get("creature", {"kind": "tall"})
    _place_creature(img, t, sc, c, c.get("x", 610), c.get("y", 1520), c.get("scale", 1.0), _reveal(t, sc, c.get("reveal_at", 0.4)))
    A.add_fog(img, t, 1150, 35)
    if _WF is None: _WF = _window_frame()
    img.alpha_composite(_WF)
    A.paste(img, _hero(sc, view="back"), 330, H+120, 1.5)
    return img, (1.0 + 0.08*t/sc["dur"], (W/2, 1000))

# ---------------- phone ----------------
def phone(t, sc):
    o = sc["opts"]
    img = Image.new("RGBA", (W, H), (6, 5, 12, 255))
    img.alpha_composite(A.glow([(140, 260, 940, 1700)], 80, (90, 110, 200), 0.35))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([170, 200, 910, 1700], radius=70, fill=(20, 20, 26))
    d.rounded_rectangle([195, 225, 885, 1675], radius=55, fill=(16, 16, 22))
    d.text((W/2, 300), o.get("time", "3:07 AM"), font=A.font(A.FONT_CAP, 46), anchor="mm", fill=(200, 200, 210))
    d.text((W/2, 370), o.get("contact", "Mom"), font=A.font(A.FONT_CAP, 54), anchor="mm", fill=(255, 255, 255))
    msgs = o.get("messages", []); n = len(msgs)
    f = _speech_frac(t, sc); y = 470
    for j, m in enumerate(msgs):
        appear = m.get("at", j/max(1, n))
        if f < appear: break
        me = m.get("me", False); txt = m["text"]
        fnt = A.font(A.FONT_CAP, 54)
        lines = _wrap(txt, fnt, 560)
        bh = 56 + 66*len(lines); w_ = max(fnt.getlength(l) for l in lines) + 60
        x0 = 855 - w_ if me else 225; x1 = 855 if me else 225 + w_
        col = (60, 110, 230) if me else (52, 52, 62)
        if m.get("creepy"): col = (120, 20, 30)
        d.rounded_rectangle([x0, y, x1, y+bh], radius=30, fill=col)
        for k, ln in enumerate(lines): d.text((x0+30, y+24+66*k), ln, font=fnt, fill=(255, 255, 255))
        y += bh + 30
    if o.get("buzz") and int(t*12) % 2 == 0 and f < 0.2:
        return img, (1.0, (W/2 + 8, H/2))
    return img, (1.0 + 0.05*t/sc["dur"], (W/2, 900))

def _wrap(text, fnt, maxw):
    words, out, cur = text.split(), [], ""
    for w in words:
        test = (cur + " " + w).strip()
        if fnt.getlength(test) > maxw and cur: out.append(cur); cur = w
        else: cur = test
    if cur: out.append(cur)
    return out

# ---------------- face close-up ----------------
def face(t, sc):
    o = sc["opts"]; c = o.get("creature", {"kind": "tall"})
    img = Image.new("RGBA", (W, H), (6, 4, 12, 255))
    g = A.ease((t - sc["lead"] - 0.5)/2.0)
    cr = _creature(c, g)
    head = cr.crop((90, 40, 340, 320)).resize((1000, 1120), Image.LANCZOS)
    eye_c = {"yellow": A.EYE, "red": A.RED_EYE}.get(c.get("eye_color", "yellow"), (240, 240, 255))
    b = A.blink(t, 3.3, 1.0)
    if not b and c.get("kind") != "faceless":
        img.alpha_composite(A.glow([(250, 620, 520, 890), (590, 620, 860, 890)], 60, eye_c, 0.7))
    img.alpha_composite(head, (40, 360))
    if b and c.get("kind") != "faceless":
        ImageDraw.Draw(img).rectangle([180, 600, 920, 920], fill=(8, 6, 14))
    return img, (1.0 + 0.2*A.ease(t/sc["dur"]), (W/2, 900))

# ---------------- jumpscare ----------------
def jumpscare(t, sc):
    o = sc["opts"]; c = o.get("creature", {"kind": "tall"})
    img = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    if t < 0.05: return img, (1.0, (W/2, H/2))
    cr = _creature(c, 1.0)
    head = cr.crop((90, 40, 340, 320)).resize((1300, 1456), Image.LANCZOS)
    eye_c = {"yellow": A.EYE, "red": A.RED_EYE}.get(c.get("eye_color", "red"), A.RED_EYE)
    img.alpha_composite(A.glow([(150, 560, 520, 930), (600, 560, 970, 930)], 70, eye_c, 1.0))
    img.alpha_composite(head, (-110, 220))
    red = Image.new("RGBA", (W, H), (200, 0, 0, int(110*max(0, 1-t/0.4)))); img.alpha_composite(red)
    sh = 30*math.sin(t*90)*max(0, 1-t/0.7)
    return img, (1.08 + 0.1*t, (W/2 + sh, H/2 - 80 + sh*0.5))

# ---------------- end card ----------------
def end(t, sc):
    o = sc["opts"]
    img = Image.new("RGBA", (W, H), (4, 3, 8, 255)); d = ImageDraw.Draw(img)
    for x, y, off in [(300, 1000, 0.0), (720, 760, 1.3), (520, 1250, 2.1), (840, 1200, 0.7), (200, 700, 1.8)]:
        if not A.blink(t, 2.2, off) and t > off*0.5:
            img.alpha_composite(A.glow([(x-40, y-14, x-6, y+14), (x+6, y-14, x+40, y+14)], 10, A.EYE, 0.9))
            d.ellipse([x-36, y-10, x-10, y+10], fill=A.EYE); d.ellipse([x+10, y-10, x+36, y+10], fill=A.EYE)
    title_card(img, sc["title"], 255, 470)
    d.text((W/2, 1500), o.get("cta", "Follow for a new story every night"), font=A.font(A.FONT_CAP, 58), anchor="mm",
           fill=(255, 255, 255), stroke_width=7, stroke_fill=(0, 0, 0))
    return img, (1.0, (W/2, H/2))

def title_card(img, title, alpha=255, y=520):
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    size = 210
    while A.font(A.FONT_TITLE, size).getlength(title) > W-120 and size > 90: size -= 10
    d.text((W/2, y), title, font=A.font(A.FONT_TITLE, size), anchor="mm", fill=(230, 40, 50, alpha),
           stroke_width=12, stroke_fill=(0, 0, 0, alpha))
    img.alpha_composite(lay)

SCENES = dict(exterior=exterior, room=room, door=door, window=window, phone=phone, face=face, jumpscare=jumpscare, end=end)
