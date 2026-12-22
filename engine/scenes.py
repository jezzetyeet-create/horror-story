"""Scene renderers. Each takes (t, sc) -> (RGBA image, (zoom, (cx, cy))).
sc holds: kind, opts, lead, speech, dur, start, hero (dict), fx (list)."""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from . import art as A
from .art import W, H

def _speech_frac(t, sc):
    return (t - sc["lead"]) / max(0.01, sc["speech"])

def _hero(sc, **over):
    h = dict(sc["hero"]); h.update(over); return A.person(**h)

def _creature(c, grin=0.0):
    return A.creature(c.get("kind", "tall"), round(grin*10)/10, c.get("outfit", 0), True, c.get("eye_color", "yellow"), c.get("hat", False))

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
    eye_c = {"yellow": A.EYE, "red": A.RED_EYE, "orange": A.ORANGE_EYE}.get(c.get("eye_color", "yellow"), (240, 240, 255))
    grin = A.ease(_speech_frac(t, sc) - c.get("grin_at", 2.0)) if "grin_at" in c else c.get("grin", 0.0)
    spr = _creature(c, grin)
    if c.get("kind") == "crawler":
        A.paste(img, spr, cx, by, scale, reveal, flip=c.get("flip", False)); return
    if not A.blink(t, 2.6) and c.get("kind") != "faceless":
        _eye_glow(img, cx, by - spr.height*scale, scale, 0.85*reveal, eye_c)
    A.paste(img, spr, cx, by, scale, reveal)


# ---------------- scarecrows (field) ----------------
def _scarecrow(img, x, by, s=1.0, alpha=1.0, seed=0):
    """Simple silhouette scarecrow: pole, crossbar, ragged shirt, sack head, wide hat. by = ground y."""
    import random as _r
    rr = _r.Random(seed); lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    a = int(255*alpha); h = 520*s
    wood = (52, 38, 30, a); cloth = (rr.randint(60, 90), rr.randint(40, 60), rr.randint(40, 70), a); sack = (120, 100, 70, a)
    d.rectangle([x-9*s, by-h, x+9*s, by], fill=wood)
    cy = by - 0.72*h; arm = 0.42*h
    d.rectangle([x-arm, cy-8*s, x+arm, cy+8*s], fill=wood)
    pts = [(x-arm*0.95, cy-12*s), (x+arm*0.95, cy-12*s), (x+arm*0.55, cy+60*s), (x+40*s, cy+190*s)]
    for k in range(6):
        pts.append((x+40*s - k*16*s, cy + (175 + (k % 2)*30)*s))
    pts += [(x-40*s, cy+190*s), (x-arm*0.55, cy+60*s)]
    d.polygon(pts, fill=cloth)
    hr = 52*s; hy = cy - 70*s
    d.ellipse([x-hr, hy-hr, x+hr, hy+hr], fill=sack)
    d.line([(x-26*s, hy+18*s), (x+26*s, hy+18*s)], fill=(30, 20, 16, a), width=max(2, int(5*s)))
    for ex in (-20, 20):
        d.line([(x+(ex-9)*s, hy-14*s), (x+(ex+9)*s, hy-4*s)], fill=(30, 20, 16, a), width=max(2, int(5*s)))
        d.line([(x+(ex-9)*s, hy-4*s), (x+(ex+9)*s, hy-14*s)], fill=(30, 20, 16, a), width=max(2, int(5*s)))
    d.ellipse([x-95*s, hy-hr-12*s, x+95*s, hy-hr+14*s], fill=(34, 26, 22, a))
    d.polygon([(x-48*s, hy-hr), (x+48*s, hy-hr), (x+20*s, hy-hr-80*s), (x-26*s, hy-hr-74*s)], fill=(34, 26, 22, a))
    img.alpha_composite(lay)

def _field(img):
    d = ImageDraw.Draw(img)
    d.rectangle([0, 1250, W, H], fill=(26, 28, 22))
    for k in range(-8, 9):
        d.line([(W/2 + k*30, 1250), (W/2 + k*260, H)], fill=(18, 20, 16), width=6)

def _fence(img, y):
    d = ImageDraw.Draw(img)
    for x in range(-20, W+60, 150):
        d.rectangle([x, y-170, x+22, y], fill=(48, 40, 34))
    d.rectangle([0, y-140, W, y-124], fill=(48, 40, 34)); d.rectangle([0, y-70, W, y-54], fill=(48, 40, 34))

# ---------------- exterior ----------------
def exterior(t, sc):
    o = sc["opts"]; place = o.get("place", "house"); red = o.get("red_sky", False)
    img = A.night_sky(sc["i"] + 1, True, red).copy()
    img.alpha_composite(A.trees(A.TREE_FAR, 1250, 12, 350, 600, 3 + sc["i"]))
    if place == "street":
        img.alpha_composite(_street(sc["i"]))
    if place == "field":
        _field(img)
    if place == "house":
        flick = 0.6 if ("flicker" in sc["fx"] and int(t*7) % 9 == 0) else 1.0
        img.alpha_composite(A.glow([(380, 1060, 700, 1220)], 50, A.GLOW, 0.35*flick))
        A.paste(img, A.house(1.0 if flick > 0.8 else 0.5), W/2, 1300)
    A.add_fog(img, t, 1080, 30, 2, 80)
    if place == "field": A.add_fog(img, t, 1300, 30, 2, 60)
    for k, sq in enumerate(o.get("scarecrows", [])):
        r = _reveal(t, sc, sq["reveal_at"]) if "reveal_at" in sq else 1.0
        if r > 0: _scarecrow(img, sq.get("x", 540), sq.get("y", 1400), sq.get("scale", 0.5), r, k)
    if place not in ("street", "field"): img.alpha_composite(A.trees(A.TREE_NEAR, 1450, 6, 650, 900, 4 + sc["i"], (230, 850)))
    if place == "road":
        d = ImageDraw.Draw(img)
        d.polygon([(380, 1250), (700, 1250), (1300, H), (-220, H)], fill=(30, 28, 36))
        for k in range(6):
            y0 = 1270 + k*k*22; d.rectangle([W/2-4-k*2, y0, W/2+4+k*2, y0+18+k*8], fill=(200, 190, 120))
        img.alpha_composite(A.glow([(160, 1380, 520, 1900), (560, 1380, 920, 1900)], 60, (255, 250, 210), 0.35))
    if o.get("wall"):
        d = ImageDraw.Draw(img); wy = o.get("wall_y", 1330); import random as _r; rr = _r.Random(5)
        x = -20
        while x < W:
            w_ = rr.randint(60, 110); h_ = rr.randint(34, 52)
            for row in range(2):
                yy = wy - (row+1)*44
                d.rounded_rectangle([x + row*30, yy, x + row*30 + w_, yy + h_], radius=14, fill=(58 + row*8, 56 + row*8, 66 + row*8), outline=(24, 22, 30), width=4)
            x += w_ + 4
    c = o.get("creature")
    if c:
        _place_creature(img, t, sc, c, c.get("x", 760), c.get("y", 1420), c.get("scale", 0.45), _reveal(t, sc, c.get("reveal_at")))
    for p in o.get("people", []):
        A.paste(img, A.person(p.get("age", "adult"), p.get("skin", 1), p.get("hair", 1), p.get("shirt", 2), p.get("eyes", "open"),
                              p.get("look", 0), p.get("view", "front")), p.get("x", 400), p.get("y", 1300), p.get("scale", 0.32))
    hero = o.get("hero")
    if hero is not None:
        A.paste(img, _hero(sc, eyes=hero.get("eyes", "open"), view=hero.get("view", "front"), look=hero.get("look", 0)), hero.get("x", 600), hero.get("y", 1300), hero.get("scale", 0.32))
    A.add_fog(img, t, 1250, 60)
    if place == "street":
        img.alpha_composite(_street_front()); return img, (1.0 + 0.12*t/sc["dur"], (W/2, 1150))
    if place == "field": return img, (1.0 + 0.12*t/sc["dur"], (W/2, 1150))
    img.alpha_composite(A.trees(A.TREE_FRONT, 1750, 3, 1000, 1300, 5 + sc["i"], (80, 1000)))
    return img, (1.0 + 0.12*t/sc["dur"], (W/2, 1150))

_STREET = {}
def _street(seed):
    """City block at night: building silhouettes with a few lit windows, sidewalk and street."""
    if seed in _STREET: return _STREET[seed]
    import random
    r = random.Random(seed + 11)
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    x = -40
    while x < W + 40:
        bw = r.randint(170, 300); top = r.randint(520, 900); col = r.choice([(22, 18, 40), (26, 20, 46), (18, 15, 34)])
        d.rectangle([x, top, x+bw, 1300], fill=col)
        for wy in range(top + 40, 1240, 90):
            for wx in range(x + 25, x + bw - 40, 70):
                lit = r.random() < 0.12
                d.rectangle([wx, wy, wx+34, wy+50], fill=(220, 180, 90) if lit else (12, 10, 22))
        x += bw + r.randint(0, 20)
    d.rectangle([0, 1300, W, 1380], fill=(46, 42, 54))          # far sidewalk
    d.rectangle([0, 1380, W, H], fill=(26, 24, 32))             # road
    for k in range(5): d.rectangle([60 + k*240, 1620, 200 + k*240, 1640], fill=(170, 160, 120))
    _STREET[seed] = im; return im

_SF = None
def _street_front():
    global _SF
    if _SF is None:
        im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        for lx in (150, 930):
            im.alpha_composite(A.glow([(lx-260, 1000, lx+260, 1420)], 70, (255, 214, 140), 0.28))
            d = ImageDraw.Draw(im)
            d.rectangle([lx-10, 520, lx+10, 1400], fill=(10, 8, 18)); d.rectangle([lx-60, 505, lx+60, 535], fill=(10, 8, 18))
            d.ellipse([lx-40, 525, lx+40, 565], fill=(255, 230, 170))
        _SF = im
    return _SF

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
        A.paste(img, A.bed(), o.get("bed_x", 380), o.get("bed_y", 1650), 1.0)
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
    if "knock_at" in sc["opts"]: b = sc["lead"] + sc["opts"]["knock_at"]*sc["speech"]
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
    for k, sq in enumerate(o.get("scarecrows", [])):
        r = _reveal(t, sc, sq["reveal_at"]) if "reveal_at" in sq else 1.0
        if r > 0: _scarecrow(img, sq.get("x", 540), sq.get("y", 1400), sq.get("scale", 0.5), r, k)
    if o.get("fence_y"): _fence(img, o["fence_y"])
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

def _demon_eyes(img, boxes, color, strength=1.0):
    """Shade a Dover-demon close-up and redraw its eyes on top as glowing slits."""
    shade = Image.new("RGBA", img.size, (6, 2, 10, 120)); img.alpha_composite(shade)
    pad = 60
    img.alpha_composite(A.glow([(x0-pad, y0-pad, x1+pad, y1+pad) for x0, y0, x1, y1 in boxes], 50, color, 0.8*strength))
    d = ImageDraw.Draw(img)
    for x0, y0, x1, y1 in boxes:
        d.ellipse([x0, y0, x1, y1], fill=color)
        cx = (x0+x1)/2; w = (x1-x0)*0.11
        d.ellipse([cx-w, y0+14, cx+w, y1-14], fill=(20, 6, 4))

# ---------------- face close-up ----------------
def face(t, sc):
    o = sc["opts"]; c = o.get("creature", {"kind": "tall"})
    img = Image.new("RGBA", (W, H), (6, 4, 12, 255))
    g = A.ease((t - sc["lead"] - 0.5)/2.0)
    cr = _creature(c, g)
    crawl = c.get("kind") == "crawler"
    demon = c.get("kind") == "demon"
    head = cr.crop((530, 30, 770, 300) if crawl else ((40, 10, 390, 330) if demon else (90, 40, 340, 320))).resize((1000, 1120), Image.LANCZOS)
    eye_c = {"yellow": A.EYE, "red": A.RED_EYE, "orange": A.ORANGE_EYE}.get(c.get("eye_color", "yellow"), (240, 240, 255))
    b = A.blink(t, 3.3, 1.0)
    if not b and c.get("kind") != "faceless":
        boxes = [(320, 730, 510, 910), (610, 730, 800, 910)] if crawl else \
                ([(300, 740, 520, 960), (540, 740, 760, 960)] if demon else [(250, 620, 520, 890), (590, 620, 860, 890)])
        img.alpha_composite(A.glow(boxes, 60, eye_c, 0.7))
    img.alpha_composite(head, (40, 360))
    if demon:
        if b: _demon_eyes(img, [], eye_c)
        else: _demon_eyes(img, [(326, 780, 511, 1007), (569, 780, 754, 1007)], eye_c)
        return img, (1.0 + 0.2*A.ease(t/sc["dur"]), (W/2, 900))
    if b and c.get("kind") != "faceless":
        ImageDraw.Draw(img).rectangle([180, 600, 920, 920], fill=(8, 6, 14))
    return img, (1.0 + 0.2*A.ease(t/sc["dur"]), (W/2, 900))

# ---------------- jumpscare ----------------
def jumpscare(t, sc):
    o = sc["opts"]; c = o.get("creature", {"kind": "tall"})
    img = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    if t < 0.05: return img, (1.0, (W/2, H/2))
    cr = _creature(c, 1.0)
    crawl = c.get("kind") == "crawler"
    demon = c.get("kind") == "demon"
    head = cr.crop((530, 30, 770, 300) if crawl else ((40, 10, 390, 330) if demon else (90, 40, 340, 320))).resize((1300, 1456), Image.LANCZOS)
    eye_c = {"yellow": A.EYE, "red": A.RED_EYE, "orange": A.ORANGE_EYE}.get(c.get("eye_color", "red"), A.RED_EYE)
    boxes = [(250, 680, 510, 950), (630, 680, 890, 950)] if crawl else \
            ([(250, 700, 540, 990), (560, 700, 850, 990)] if demon else [(150, 560, 520, 930), (600, 560, 970, 930)])
    img.alpha_composite(A.glow(boxes, 70, eye_c, 1.0))
    img.alpha_composite(head, (-110, 220))
    if demon: _demon_eyes(img, [(261, 766, 503, 1062), (577, 766, 818, 1062)], eye_c, 1.2)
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

# ---------------- security monitor (CCTV) ----------------
def _cctv(feed_img, label, t, static=0.0):
    g = feed_img.convert("L").convert("RGB")
    arr = np.asarray(g).astype(np.float32)
    arr = arr*np.array([0.75, 1.0, 0.8]) * 1.35 + 8
    arr[::4] *= 0.7                                             # scanlines
    if static > 0:
        n = np.random.default_rng(int(t*30)).integers(0, 255, arr.shape[:2]).astype(np.float32)
        arr = arr*(1-static) + n[..., None]*static
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB").convert("RGBA")
    d = ImageDraw.Draw(im); f = A.font(A.FONT_CAP, max(18, im.width//16))
    d.text((20, 14), label, font=f, fill=(230, 240, 230))
    if int(t*2) % 2 == 0: d.ellipse([im.width-50, 22, im.width-26, 46], fill=(230, 40, 40))
    return im

def monitor(t, sc):
    """Security-camera feeds. opts.feeds: list (1 or 4) of {label, scene: room|exterior, opts, static_at}.
    opts.time: timestamp text shown under the screen."""
    o = sc["opts"]; feeds = o.get("feeds", [{"label": "CAM 1", "opts": {"room": "hallway"}}])
    img = Image.new("RGBA", (W, H), (8, 8, 12, 255)); d = ImageDraw.Draw(img)
    d.rounded_rectangle([20, 220, W-20, 1380], radius=30, fill=(26, 26, 30))
    boxes = [(50, 250, W-50, 1300)] if len(feeds) == 1 else \
            [(50, 250, 530, 765), (550, 250, W-50, 765), (50, 785, 530, 1300), (550, 785, W-50, 1300)]
    f = _speech_frac(t, sc)
    for (x0, y0, x1, y1), fd in zip(boxes, feeds):
        sub = dict(sc); so = {"hero": None}; so.update(fd.get("opts", {})); sub["opts"] = so
        im, _ = SCENES[fd.get("scene", "room")](t, sub)
        bw, bh = x1-x0, y1-y0
        # crop a region of the full frame matching the box aspect around the feed focus
        cy = so.get("focus_y", 1150); ch = W*bh/bw; top = max(0, min(H-ch, cy-ch/2))
        im = im.crop((0, int(top), W, int(top+ch))).resize((bw, bh), Image.BILINEAR)
        st = 0.0
        if f > fd.get("static_at", 9): st = 0.9
        elif "static" in sc["fx"]: st = 0.12
        img.alpha_composite(_cctv(im, fd.get("label", "CAM"), t, st), (x0, y0))
    d = ImageDraw.Draw(img)
    d.text((W/2, 1340), o.get("time", "02:14:07"), font=A.font(A.FONT_CAP, 44), anchor="mm", fill=(140, 230, 150))
    return img, (1.0 + 0.08*t/sc["dur"], tuple(o.get("focus", (W/2, 780))))

# ---------------- elevator ----------------
_EL = None
def elevator(t, sc):
    """Inside an elevator. opts: floors (list shown over the narration), doors_open_at (0-1), creature (appears
    in the doorway at reveal_at, or inside if creature.inside), hero."""
    global _EL
    o = sc["opts"]; f = _speech_frac(t, sc)
    if _EL is None:
        bg = A.gradient((70, 66, 74), (24, 22, 28)); d = ImageDraw.Draw(bg)
        d.polygon([(0, 0), (160, 200), (160, 1500), (0, H)], fill=(48, 46, 54))
        d.polygon([(W, 0), (W-160, 200), (W-160, 1500), (W, H)], fill=(44, 42, 50))
        d.polygon([(0, H), (160, 1500), (W-160, 1500), (W, H)], fill=(34, 30, 34))
        d.rectangle([180, 180, W-180, 200], fill=(230, 230, 200))
        d.rounded_rectangle([W-150, 760, W-50, 1180], radius=12, fill=(30, 30, 36))
        for k in range(6):
            yy = 800 + k*62; d.ellipse([W-118, yy, W-82, yy+36], outline=(190, 190, 200), width=4)
        _EL = bg
    img = _EL.copy(); d = ImageDraw.Draw(img)
    op = A.ease((f - o.get("doors_open_at", 9))/0.25) if "doors_open_at" in o else 0.0
    dx0, dx1, dy0, dy1 = 240, W-240, 300, 1500; mid = W/2
    d.rectangle([dx0, dy0, dx1, dy1], fill=(6, 5, 10))
    c = o.get("creature")
    if c and not c.get("inside") and op > 0:
        hall = A.interior("hallway").crop((dx0, dy0, dx1, dy1)); img.alpha_composite(hall, (dx0, dy0))
        _place_creature(img, t, sc, c, c.get("x", W/2), c.get("y", 1500), c.get("scale", 0.95), _reveal(t, sc, c.get("reveal_at", 0.5)))
    gap = (mid - dx0)*op
    d = ImageDraw.Draw(img)
    for xa, xb in ((dx0, mid - gap), (mid + gap, dx1)):
        if xb - xa > 2:
            d.rectangle([xa, dy0, xb, dy1], fill=(120, 118, 128)); d.line([(xa+6, dy0), (xa+6, dy1)], fill=(150, 148, 158), width=4)
    d.rectangle([dx0-20, dy0-20, dx1+20, dy0], fill=(40, 38, 44))
    floors = o.get("floors", ["1"])
    idx = min(len(floors)-1, max(0, int(f*len(floors)))) if f > 0 else 0
    d.rounded_rectangle([mid-110, 210, mid+110, 290], radius=10, fill=(10, 6, 6))
    d.text((mid, 250), str(floors[idx]), font=A.font(A.FONT_TITLE, 70), anchor="mm", fill=(255, 70, 50))
    if c and c.get("inside"):
        _place_creature(img, t, sc, c, c.get("x", 330), c.get("y", 1700), c.get("scale", 1.0), _reveal(t, sc, c.get("reveal_at", 0.5)))
    hero = o.get("hero")
    if hero is not None:
        eyes = "scared" if f > hero.get("scared_at", 9) else hero.get("eyes", "open")
        A.paste(img, _hero(sc, eyes=eyes, look=hero.get("look", 0), view=hero.get("view", "front")), hero.get("x", 760), hero.get("y", 1800), hero.get("scale", 1.0))
    return img, (1.0 + 0.08*t/sc["dur"], tuple(o.get("focus", (W/2, 1000))))

# ---------------- truck cab (driver's view) ----------------
def cab(t, sc):
    """Driver's seat at night. Road through the windshield, dashboard radio, rear-view mirror.
    opts: radio (display text), radio_off (bool: display dark, knob at OFF), mirror_creature {reveal_at, eye_color},
    hands (bool)."""
    o = sc["opts"]; f = _speech_frac(t, sc)
    sub = dict(sc); sub["opts"] = {"place": "road"}
    img, _ = exterior(t*0.6, sub)
    img = img.copy(); d = ImageDraw.Draw(img)
    # windshield frame + dash
    d.polygon([(0, 0), (W, 0), (W, 150), (0, 150)], fill=(10, 9, 14))
    d.polygon([(0, 0), (120, 150), (60, 1180), (0, 1180)], fill=(14, 12, 18))
    d.polygon([(W, 0), (W-120, 150), (W-60, 1180), (W, 1180)], fill=(14, 12, 18))
    d.polygon([(0, 1140), (W, 1100), (W, H), (0, H)], fill=(22, 20, 26))
    d.rectangle([0, 1100, W, 1150], fill=(32, 30, 38))
    # gauges glow
    img.alpha_composite(A.glow([(90, 1210, 250, 1330), (290, 1210, 450, 1330)], 18, (90, 200, 255), 0.35))
    d = ImageDraw.Draw(img)
    for gx in (170, 370):
        d.ellipse([gx-70, 1200, gx+70, 1340], outline=(80, 170, 220), width=6)
        d.line([(gx, 1270), (gx+40, 1225)], fill=(255, 120, 80), width=6)
    # radio (kept below captions at y~1440)
    rx0, ry0, rx1, ry1 = 560, 1560, 1000, 1700
    d.rounded_rectangle([rx0-20, ry0-20, rx1+20, ry1+20], radius=14, fill=(12, 11, 16))
    off = o.get("radio_off", False)
    if not off:
        img.alpha_composite(A.glow([(rx0, ry0, rx1, ry1)], 24, (90, 255, 140), 0.25))
        d = ImageDraw.Draw(img)
        d.rounded_rectangle([rx0, ry0, rx1, ry1], radius=8, fill=(10, 40, 20))
        txt = o.get("radio", "3:00 AM")
        if not o.get("radio_blink") or int(t*3) % 2 == 0:
            d.text(((rx0+rx1)/2, (ry0+ry1)/2), txt, font=A.font(A.FONT_CAP, 64), anchor="mm", fill=(120, 255, 160))
    else:
        d.rounded_rectangle([rx0, ry0, rx1, ry1], radius=8, fill=(4, 4, 6))
    d.ellipse([rx0+30, ry1+40, rx0+130, ry1+140], fill=(40, 38, 46), outline=(90, 88, 96), width=5)
    d.text((rx0+150, ry1+90), "OFF" if off else "ON", font=A.font(A.FONT_CAP, 44), anchor="lm", fill=(170, 170, 180))
    # steering wheel (lower left)
    d.ellipse([-260, 1520, 520, 2300], outline=(8, 7, 10), width=70)
    d.rectangle([110, 1880, 150, H], fill=(8, 7, 10))
    if o.get("hands", True):
        sk = A.SKINS[sc["hero"].get("skin", 1) % 4]
        d.ellipse([-30, 1600, 110, 1720], fill=sk); d.ellipse([400, 1620, 520, 1740], fill=sk)
    # rear-view mirror: shows the dark back seat
    mx0, my0, mx1, my1 = 330, 190, 750, 390
    d.rectangle([W/2-12, 150, W/2+12, my0], fill=(10, 9, 14))
    d.rounded_rectangle([mx0-14, my0-14, mx1+14, my1+14], radius=40, fill=(10, 9, 14))
    mir = Image.new("RGBA", (mx1-mx0, my1-my0), (22, 20, 30, 255)); md = ImageDraw.Draw(mir)
    md.rectangle([0, 120, mx1-mx0, my1-my0], fill=(34, 26, 30))             # seat back
    md.rectangle([20, 20, mx1-mx0-20, 100], fill=(10, 10, 22))              # rear window
    mc = o.get("mirror_creature")
    if mc:
        r = _reveal(t, sc, mc.get("reveal_at", 0.4))
        if r > 0:
            ec = {"yellow": A.EYE, "red": A.RED_EYE, "orange": A.ORANGE_EYE}.get(mc.get("eye_color", "red"), (240, 240, 255))
            cr = _creature({"kind": "crawler"}, mc.get("grin", 0.0)).crop((540, 40, 780, 300)).resize((180, 195))
            if r < 1: a = cr.getchannel("A").point(lambda v: int(v*r)); cr.putalpha(a)
            mir.alpha_composite(cr, (int((mx1-mx0)/2 - 90 + mc.get("dx", 60)), 30))
            ex = (mx1-mx0)/2 - 90 + mc.get("dx", 60)
            mir.alpha_composite(A.glow([(ex+40, 70, ex+90, 120), (ex+100, 70, ex+150, 120)], 10, ec, 0.9*r, size=mir.size))
    mask = Image.new("L", mir.size, 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, mir.width, mir.height], radius=34, fill=255)
    img.paste(mir, (mx0, my0), mask)
    if "dark" in sc["fx"]: pass
    z0, z1 = o.get("zoom", (1.0, 1.06))
    return img, (z0 + (z1-z0)*t/sc["dur"], tuple(o.get("focus", (W/2, 900))))

# ---------------- mirror (covered mirrors) ----------------
def mirror(t, sc):
    """A wall mirror. Its reflection shows `reflect` room (hallway|bedroom|...) with the hero (front view) and an
    optional creature standing behind the hero. opts: sheet (0..1 how much a sheet covers it), sheet_fall_at (0-1),
    creature {kind, reveal_at, x, scale, eye_color, outfit}, hero {eyes, scared_at, y} or null, bed (bool)."""
    o = sc["opts"]; f = _speech_frac(t, sc)
    img = A.interior(o.get("room", "hallway")).copy()
    img.alpha_composite(Image.new("RGBA", (W, H), (0, 0, 0, 120)))
    mx0, my0, mx1, my1 = 170, 230, 910, 1330
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([mx0-40, my0-40, mx1+40, my1+40], radius=30, fill=(70, 50, 30), outline=(120, 90, 50), width=10)
    ref = A.interior(o.get("reflect", "hallway")).copy()
    if o.get("bed"): A.paste(ref, A.bed(), 520, 1650, 1.0)
    c = o.get("creature")
    hero = o.get("hero", {})
    if c: _place_creature(ref, t, sc, c, c.get("x", 600), c.get("y", 1620), c.get("scale", 1.25), _reveal(t, sc, c.get("reveal_at", 0.4)))
    if hero is not None:
        eyes = "scared" if f > hero.get("scared_at", 9) else hero.get("eyes", "open")
        if eyes == "open" and A.blink(t, 2.9): eyes = "closed"
        A.paste(ref, _hero(sc, eyes=eyes, look=hero.get("look", 0)), hero.get("x", 540), hero.get("y", 1900), hero.get("scale", 1.5))
    ref = ref.transpose(Image.FLIP_LEFT_RIGHT)
    # crop the middle of the reflected room into the mirror
    cw, ch = mx1-mx0, my1-my0; sx = (W-cw*1.3)/2
    ref = ref.resize((W, H), Image.BILINEAR, box=(sx, 470, sx+cw*1.3, 470+ch*1.3)).resize((cw, ch))
    ref = Image.blend(ref, Image.new("RGBA", ref.size, (60, 70, 90, 255)), 0.12)
    img.alpha_composite(ref, (mx0, my0))
    img.alpha_composite(A.glow([(mx0+60, my0+40, mx0+120, my1-200)], 30, (255, 255, 255), 0.08))
    cover = o.get("sheet", 0.0)
    if "sheet_fall_at" in o: cover = 1.0 - A.ease((f - o["sheet_fall_at"])/0.12)
    if cover > 0:
        d = ImageDraw.Draw(img)
        top = my0 - 60 + (1-cover)*(my1-my0+200)
        if top < my1 + 60:
            d.polygon([(mx0-70, top), (mx1+70, top), (mx1+90, my1+80), (mx0-90, my1+80)], fill=(196, 190, 182))
            for k in range(6):
                x = mx0 - 40 + k*(mx1-mx0+80)/5
                d.line([(x, top+30), (x+20, my1+70)], fill=(160, 154, 148), width=6)
    z0, z1 = o.get("zoom", (1.0, 1.08))
    return img, (z0 + (z1-z0)*t/sc["dur"], tuple(o.get("focus", (W/2, 800))))

# ---------------- snow tracks (hoofprints) ----------------
def _hoof(d, x, y, r, a=255):
    """One small cloven hoofprint, toe pointing up the screen."""
    col = (38, 46, 84, a)
    for side in (-1, 1):
        d.ellipse([x + side*r*0.52 - r*0.45, y - r, x + side*r*0.52 + r*0.45, y + r*0.8], fill=col)

def _falling(img, t, n=140):
    d = ImageDraw.Draw(img); r = np.random.default_rng(4)
    xs, ys = r.random(n)*W, r.random(n)*H; sz = r.integers(2, 6, n)
    for x, y, k in zip(xs, ys, sz):
        yy = (y + t*(40 + 22*k)) % H; xx = x + 14*math.sin(t*1.3 + y)
        d.ellipse([xx, yy, xx + k, yy + k], fill=(235, 240, 255))

def _along(pts, n):
    seg = [math.dist(a, b) for a, b in zip(pts, pts[1:])]; total = sum(seg); out = []
    for i in range(n):
        left = total*i/max(1, n-1)
        for (a, b), L in zip(zip(pts, pts[1:]), seg):
            if left <= L + 1e-6:
                k = left/L; out.append((a[0] + (b[0]-a[0])*k, a[1] + (b[1]-a[1])*k)); break
            left -= L
    return out

def tracks(t, sc):
    """Snowy night with a single line of hoofprints that appears step by step.
    opts: view field|roof|door, pipe (drain pipe across the field trail), start (0-1 share of prints already there), creature (+reveal_at), hero."""
    o = sc["opts"]; view = o.get("view", "field"); f = max(0.0, min(1.0, _speech_frac(t, sc)))
    img = A.night_sky(sc["i"] + 2, True).copy()
    img.alpha_composite(A.trees(A.TREE_FAR, 1080, 12, 250, 430, 9 + sc["i"]))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 1060, W, H], fill=(176, 188, 220))
    d.ellipse([-500, 1010, 700, 1200], fill=(176, 188, 220)); d.ellipse([500, 1000, 1600, 1180], fill=(166, 178, 212))
    snow = (214, 224, 248)
    if view == "field":
        path = [(520, 1880), (640, 1660), (470, 1470), (570, 1300), (500, 1180), (545, 1070)]
        n = 22; size = lambda y: 8 + 30*max(0, y - 1060)/820
    elif view == "roof":
        d.rectangle([330, 760, 900, 1250], fill=(58, 44, 52))                    # cottage
        d.polygon([(270, 790), (615, 470), (960, 790)], fill=snow)
        d.rectangle([760, 520, 830, 700], fill=(50, 38, 46)); d.rectangle([748, 505, 842, 535], fill=snow)
        for wx in (420, 690):
            d.rectangle([wx, 900, wx+120, 1050], fill=(240, 190, 100)); d.line([(wx+60, 900), (wx+60, 1050)], fill=(58, 44, 52), width=10)
        d.rectangle([0, 1040, 330, 1260], fill=(64, 62, 76))                     # garden wall
        for k in range(3): d.line([(0, 1090 + k*55), (330, 1090 + k*55)], fill=(40, 38, 50), width=5)
        d.rounded_rectangle([-20, 990, 345, 1055], radius=24, fill=snow)
        path = [(120, 1850), (90, 1500), (150, 1290), (60, 1030), (320, 1010), (330, 760), (615, 505), (900, 760), (1040, 720)]
        n = 30; size = lambda y: 22
    else:
        d.rectangle([140, 240, 940, 1250], fill=(56, 42, 50))                    # house front
        for yy in range(300, 1250, 70): d.line([(140, yy), (940, yy)], fill=(44, 32, 40), width=4)
        d.polygon([(80, 270), (540, 20), (1000, 270)], fill=snow)
        d.rectangle([410, 640, 670, 1230], fill=(30, 20, 22), outline=(96, 70, 54), width=14)
        d.ellipse([620, 930, 646, 956], fill=(214, 170, 90))
        img.alpha_composite(A.glow([(180, 640, 360, 860), (720, 640, 900, 860)], 40, A.GLOW, 0.45))
        d = ImageDraw.Draw(img)
        for wx in (190, 730):
            d.rectangle([wx, 650, wx+160, 850], fill=(240, 190, 100)); d.line([(wx+80, 650), (wx+80, 850)], fill=(56, 42, 50), width=10)
        d.rounded_rectangle([360, 1225, 720, 1295], radius=20, fill=snow)
        path = [(180, 1900), (420, 1680), (360, 1500), (520, 1380), (540, 1260)]
        n = 17; size = lambda y: 12 + 24*max(0, y - 1200)/700
    pts = _along(path, n); st = o.get("start", 0.15)
    shown = int(round(n*min(1.0, st + (1 - st)*f/0.85)))
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(layer)
    for i, (x, y) in enumerate(pts[:shown]):
        _hoof(ld, x + (7 if i % 2 else -7), y, size(y))
    img.alpha_composite(layer)
    if o.get("pipe"):   # narrow drain pipe lying across the trail: prints go in one side, out the other
        d = ImageDraw.Draw(img)
        d.rectangle([180, 1285, 860, 1375], fill=(92, 78, 82), outline=(36, 30, 40), width=6)
        d.rounded_rectangle([170, 1270, 870, 1298], radius=14, fill=snow)
        for px in (180, 860):
            d.ellipse([px-30, 1285, px+30, 1375], fill=(70, 58, 64), outline=(36, 30, 40), width=6)
            d.ellipse([px-18, 1300, px+18, 1360], fill=(8, 6, 12))
    c = o.get("creature")
    if c:
        _place_creature(img, t, sc, c, c.get("x", 540), c.get("y", 1230), c.get("scale", 0.5), _reveal(t, sc, c.get("reveal_at", 0.5)))
    hero = o.get("hero")
    if hero is not None:
        eyes = "scared" if f > hero.get("scared_at", 9) else hero.get("eyes", "open")
        A.paste(img, _hero(sc, eyes=eyes, view=hero.get("view", "front"), look=hero.get("look", 0)), hero.get("x", 820), hero.get("y", 1800), hero.get("scale", 0.9))
    _falling(img, t)
    z0, z1 = o.get("zoom", (1.0, 1.08))
    return img, (z0 + (z1-z0)*t/sc["dur"], tuple(o.get("focus", (W/2, 1100))))

# ---------------- misty mountain summit ----------------
def summit(t, sc):
    """Mountain top in thick mist. opts: figure {x, y, scale, reveal_at} (huge grey shape in the mist),
    crunch [fractions] (slow heavy steps behind), run (bool), hero {x, y, scale, scared_at, view} or null."""
    import random as _r
    o = sc["opts"]; f = max(0.0, min(1.0, _speech_frac(t, sc)))
    img = A.gradient((34, 40, 56), (112, 120, 136)).convert("RGBA")
    d = ImageDraw.Draw(img)
    d.polygon([(0, 1060), (260, 850), (470, 1000), (760, 780), (W, 1010), (W, H), (0, H)], fill=(66, 72, 88))
    fg = o.get("figure")
    if fg:
        r = _reveal(t, sc, fg.get("reveal_at"))
        if r > 0:
            spr = A.creature("shadow", 0.0, 0, True, "white", False)
            grey = Image.new("RGBA", spr.size, (38, 42, 54, 255)); grey.putalpha(spr.getchannel("A"))
            s_ = fg.get("scale", 1.05)*(1 + 0.08*f)
            A.paste(img, grey.filter(ImageFilter.GaussianBlur(4)), fg.get("x", 620), fg.get("y", 1330), s_, 0.85*r)
            if f > 0.5: _eye_glow(img, fg.get("x", 620), fg.get("y", 1330) - spr.height*s_, s_, 0.8*r, (240, 240, 255))
    A.add_fog(img, t, 900, 50, 3, 120)
    d = ImageDraw.Draw(img)
    d.polygon([(0, 1290), (300, 1220), (640, 1300), (W, 1230), (W, H), (0, H)], fill=(38, 40, 50))
    rr = _r.Random(11)
    for _ in range(26):
        x = rr.randint(0, W); y = rr.randint(1280, 1860); w_ = rr.randint(40, 130)
        d.ellipse([x-w_, y-w_*0.4, x+w_, y+w_*0.4], fill=(52 + rr.randint(0, 24),)*2 + (74 + rr.randint(0, 20),), outline=(22, 24, 32), width=4)
    for k, (w_, y) in enumerate(((100, 1290), (78, 1230), (60, 1180), (40, 1135), (24, 1100))):
        d.ellipse([170-w_, y-34, 170+w_, y+34], fill=(96 + k*5, 98 + k*5, 110 + k*5), outline=(30, 30, 40), width=5)
    hero = o.get("hero", {})
    if hero is not None:
        run = o.get("run", False)
        eyes = "scared" if (run or f > hero.get("scared_at", 9)) else ("closed" if A.blink(t, 2.8) else "open")
        x = hero.get("x", 600) + (-260*f + 130 if run else 0); y = hero.get("y", 1340) - (abs(math.sin(t*11))*34 if run else 0)
        A.paste(img, _hero(sc, eyes=eyes, view=hero.get("view", "front")), x, y, hero.get("scale", 0.75))
    d = ImageDraw.Draw(img)
    for j, at in enumerate(o.get("crunch", [])):
        kt = sc["lead"] + at*sc["speech"]
        if 0 <= t-kt < 0.55:
            d.text((780 - (j % 2)*160, 480 + (j % 3)*90), "CRUNCH", font=A.font(A.FONT_TITLE, 130), anchor="mm", fill=(240, 244, 250), stroke_width=10, stroke_fill=(0, 0, 0))
    A.add_fog(img, t, 1180, 70, 2, 100)
    img.alpha_composite(A.vignette(170))
    return img, (1.0 + 0.1*t/sc["dur"], (W/2, 1050))

# ---------------- timeline (what-if / fun-fact scenes) ----------------
def timeline(t, sc):
    """opts: label ("HOUR 6"), stat ("63%"), stat_note ("of people hallucinate"), step (0-1 progress on bar),
    ticks ["HR 1","HR 6","DAY 2"], color [r,g,b], pulse (bool)."""
    o = sc["opts"]; col = tuple(o.get("color", (230, 40, 50)))
    img = Image.new("RGBA", (W, H), (5, 4, 9, 255))
    img.alpha_composite(A.glow([(140, 520, 940, 1100)], 140, col, 0.22 + (0.1*math.sin(t*5) if o.get("pulse", True) else 0)))
    d = ImageDraw.Draw(img); f = _speech_frac(t, sc)
    d.text((W/2, 330), o.get("label", "HOUR 1"), font=A.font(A.FONT_TITLE, 190), anchor="mm", fill=col+(255,), stroke_width=10, stroke_fill=(0, 0, 0))
    ticks = o.get("ticks", []); step = o.get("step", 0.5); x0, x1, y = 140, 940, 560
    d.rounded_rectangle([x0, y-10, x1, y+10], radius=10, fill=(40, 36, 50))
    d.rounded_rectangle([x0, y-10, x0 + (x1-x0)*step*A.ease(min(1, f*3)), y+10], radius=10, fill=col)
    for i, tk in enumerate(ticks):
        x = x0 + (x1-x0)*i/max(1, len(ticks)-1); on = i/max(1, len(ticks)-1) <= step + 0.001
        d.ellipse([x-16, y-16, x+16, y+16], fill=col if on else (60, 54, 74))
        d.text((x, y+56), tk, font=A.font(A.FONT_CAP, 38), anchor="mm", fill=(220, 220, 230) if on else (110, 104, 130))
    if o.get("stat"):
        k = A.ease(min(1, f*4)); sz = int(250 + 40*(1-k))
        d.text((W/2, 900), o["stat"], font=A.font(A.FONT_TITLE, sz), anchor="mm", fill=(255, 255, 255, 255), stroke_width=12, stroke_fill=(0, 0, 0))
        fnt = A.font(A.FONT_CAP, 60)
        for j, ln in enumerate(_wrap(o.get("stat_note", ""), fnt, 800)):
            d.text((W/2, 1090 + 76*j), ln, font=fnt, anchor="mm", fill=(255, 210, 120))
    img.alpha_composite(A.vignette(200))
    return img, (1.0 + 0.06*t/sc["dur"], (W/2, 800))

# ---------------- frozen lake (ice) ----------------
def _knock_words(img, t, sc, x, y):
    d = ImageDraw.Draw(img)
    for j, kt in enumerate(knock_times(sc)):
        if 0 <= t-kt < 0.5:
            d.text((x + (j % 2)*130 - 60, y + j*75), "KNOCK", font=A.font(A.FONT_TITLE, 120), anchor="mm",
                   fill=(235, 245, 255), stroke_width=9, stroke_fill=(0, 0, 0))

def _cracks(d, cx, cy, seed, n=9, reach=420):
    r = np.random.default_rng(seed)
    for k in range(n):
        a = k*6.283/n + r.random()*0.5; x, y = cx, cy
        for _ in range(4):
            nx = x + math.cos(a + r.random()*0.8 - 0.4)*reach/4; ny = y + math.sin(a + r.random()*0.8 - 0.4)*reach/4
            d.line([(x, y), (nx, ny)], fill=(190, 214, 235), width=4); x, y = nx, ny

def ice(t, sc):
    """Frozen lake. opts view: surface (hero on the ice by a fishing hole) | down (looking into the ice at a face
    that rises, reveal_at) | under (from below the ice, someone above waves and walks off, leave_at).
    knocks (int), knock_at (0-1), hero {x, y, scale, scared_at, view} or null."""
    o = sc["opts"]; view = o.get("view", "surface"); f = max(0.0, min(1.0, _speech_frac(t, sc)))
    bump = 0.0
    for kt in knock_times(sc):
        if 0 <= t-kt < 0.18: bump = 14*math.sin((t-kt)*120)*(1-(t-kt)/0.18)
    if view == "surface":
        img = A.night_sky(sc["i"] + 5, True).copy()
        img.alpha_composite(A.trees(A.TREE_FAR, 1010, 16, 180, 360, 21))
        d = ImageDraw.Draw(img)
        d.rectangle([0, 1000, W, H], fill=(112, 140, 178))
        for k in range(14):
            y = 1040 + k*k*5; d.line([((k*317) % 700, y), ((k*317) % 700 + 260 + k*12, y)], fill=(150, 178, 210), width=5)
        img.alpha_composite(A.glow([(660, 1170, 900, 1330)], 70, A.GLOW, 0.55))
        d = ImageDraw.Draw(img)
        d.ellipse([250, 1300, 560, 1400], fill=(190, 214, 236)); d.ellipse([280, 1315, 530, 1385], fill=(8, 12, 30))
        d.line([(600, 1130), (405, 1345)], fill=(60, 40, 30), width=9)
        d.rounded_rectangle([745, 1190, 815, 1290], radius=14, fill=(250, 200, 110), outline=(40, 30, 30), width=9)
        d.arc([750, 1145, 810, 1215], 180, 360, fill=(40, 30, 30), width=9)
        for kt in knock_times(sc):
            k = (t-kt)/0.6
            if 0 <= k < 1: d.ellipse([405-420*k, 1350-120*k, 405+420*k, 1350+120*k], outline=(225, 240, 255), width=6)
        hero = o.get("hero", {})
        if hero is not None:
            eyes = "scared" if f > hero.get("scared_at", 9) else "open"
            if eyes == "open" and A.blink(t, 2.8): eyes = "closed"
            A.paste(img, _hero(sc, eyes=eyes, view=hero.get("view", "front")), hero.get("x", 660) + bump, hero.get("y", 1330), hero.get("scale", 0.95))
        _knock_words(img, t, sc, 330, 720)
        _falling(img, t, 90)
        focus, z = (W/2, 1100), (1.0, 1.09)
    elif view == "down":
        img = A.gradient((26, 52, 86), (8, 16, 36)).convert("RGBA")
        r = _reveal(t, sc, o.get("reveal_at", 0.25))
        if r > 0:
            rise = (1-r)*160
            spr = _hero(sc, eyes="scared", view="front")
            spr = Image.blend(spr, Image.new("RGBA", spr.size, (120, 165, 210, 255)), 0.45) if spr.mode == "RGBA" else spr
            spr.putalpha(_hero(sc, eyes="scared").getchannel("A"))
            sc_ = 1000.0/spr.height*1.9
            A.paste(img, spr, W/2, 330 + rise + spr.height*sc_, sc_*(0.85 + 0.15*r), 0.92*r)
            d = ImageDraw.Draw(img)
            hit = f > o.get("pound_at", 0.4) and math.sin(t*11) > 0
            for hx, side in ((190, 0), (890, 1)):
                up = 26 if (hit == bool(side)) else 0
                col = (150, 188, 222, int(235*r))
                lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
                ld.ellipse([hx-80, 1010-up, hx+80, 1180-up], fill=col)
                for k in range(4):
                    fx = hx - 72 + k*38
                    ld.rounded_rectangle([fx, 900-up+(18 if k in (0, 3) else 0), fx+32, 1070-up], radius=16, fill=col)
                img.alpha_composite(lay)
        img.alpha_composite(Image.new("RGBA", (W, H), (170, 210, 240, 40)))
        d = ImageDraw.Draw(img)
        _cracks(d, 190, 1100, 3, 7, 330); _cracks(d, 890, 1090, 8, 7, 330)
        _knock_words(img, t, sc, W/2, 220)
        focus, z = (W/2, 800), (1.0, 1.12)
    else:
        img = A.gradient((40, 74, 108), (2, 4, 14)).convert("RGBA")
        img.alpha_composite(A.glow([(200, 200, 880, 760)], 110, (170, 215, 245), 0.7))
        leave = A.ease((f - o.get("leave_at", 0.65))/0.35)
        x = W/2 + leave*720
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay); col = (8, 14, 28, 255)
        d.ellipse([x-85, 270, x+85, 440], fill=col)
        d.rounded_rectangle([x-150, 430, x+150, 810], radius=70, fill=col)
        wave = 40*math.sin(t*6) if f > o.get("wave_at", 0.4) else 0
        d.line([(x+110, 500), (x+250, 420), (x+270+wave, 270)], fill=col, width=58)
        d.line([(x-120, 500), (x-190, 700)], fill=col, width=58)
        for lx in (-70, 70): d.line([(x+lx, 780), (x+lx*1.4, 960)], fill=col, width=80)
        img.alpha_composite(lay.filter(ImageFilter.GaussianBlur(4)))
        d = ImageDraw.Draw(img)
        _cracks(d, 170, 330, 11, 6, 360); _cracks(d, 930, 900, 5, 6, 360)
        r = np.random.default_rng(9)
        for bx, by, sz in zip(r.random(50)*W, r.random(50)*H, r.integers(5, 20, 50)):
            yy = (by - t*(50 + 6*sz)) % H
            d.ellipse([bx, yy, bx+sz, yy+sz], outline=(170, 205, 235), width=3)
        focus, z = (W/2, 700), (1.0, 1.1)
    return img, (z[0] + (z[1]-z[0])*t/sc["dur"], focus)

# ---------------- underground ice cave (cave) ----------------
def cave(t, sc):
    """Lamp-lit cave. opts: label (small text on top), hero {x, y, scale, scared_at} or null,
    marks (count of tally scratches), marks_at / marks_end (fractions of speech), eyes_at (eyes open in the dark)."""
    import random as _r
    o = sc["opts"]; f = max(0.0, min(1.0, _speech_frac(t, sc)))
    img = Image.new("RGBA", (W, H), (12, 14, 22, 255))
    img.alpha_composite(A.glow([(60, 420, 1020, 1520)], 180, (255, 186, 96), 0.34 + 0.03*math.sin(t*9)))
    d = ImageDraw.Draw(img); rr = _r.Random(23)
    for x in range(-40, W+80, 96):
        h = rr.randint(120, 380); w_ = rr.randint(46, 80)
        d.polygon([(x-w_, 0), (x+w_, 0), (x+rr.randint(-20, 20), h)], fill=(34, 42, 60), outline=(120, 150, 190))
    d.polygon([(0, 0), (150, 0), (90, 700), (170, 1100), (60, H), (0, H)], fill=(20, 22, 32))
    d.polygon([(W, 0), (W-130, 0), (W-70, 640), (W-190, 1150), (W-60, H), (W, H)], fill=(20, 22, 32))
    d.polygon([(0, 1310), (330, 1270), (700, 1330), (W, 1265), (W, H), (0, H)], fill=(44, 40, 46))
    d.polygon([(690, 1300), (850, 1060), (1010, 1300)], fill=(122, 74, 40), outline=(20, 14, 10))
    d.polygon([(810, 1300), (850, 1130), (900, 1300)], fill=(26, 18, 16))
    n = o.get("marks", 0)
    if n:
        a0, a1 = o.get("marks_at", 0.2), o.get("marks_end", 0.8)
        shown = int(n*max(0.0, min(1.0, (_speech_frac(t, sc) - a0)/max(0.01, a1 - a0))) + 0.999)
        for i in range(min(n, shown)):
            g, k = divmod(i, 5); x = 190 + (g % 3)*250; y = 520 + (g // 3)*170
            col = (236, 232, 220)
            if k < 4: d.line([(x + k*42, y + rr.randint(-6, 6)), (x + k*42 + rr.randint(-8, 8), y + 120)], fill=col, width=11)
            else: d.line([(x - 24, y + 92), (x + 150, y + 24)], fill=col, width=11)
    if o.get("label"):
        d.text((W/2, 330), o["label"], font=A.font(A.FONT_TITLE, 150), anchor="mm", fill=(250, 240, 220), stroke_width=10, stroke_fill=(0, 0, 0))
    img.alpha_composite(A.glow([(95, 1215, 215, 1335)], 40, (255, 200, 110), 0.9))
    d = ImageDraw.Draw(img); d.rounded_rectangle([135, 1240, 177, 1305], radius=14, fill=(255, 224, 150), outline=(30, 20, 10), width=5)
    ea = o.get("eyes_at")
    if ea is not None:
        r = _reveal(t, sc, ea)
        if r > 0 and not A.blink(t, 2.9):
            img.alpha_composite(A.glow([(895, 800, 925, 825), (965, 800, 995, 825)], 9, (240, 240, 255), r))
    hero = o.get("hero", {})
    if hero is not None:
        eyes = "scared" if f > hero.get("scared_at", 9) else ("closed" if A.blink(t, 3.1) else "open")
        A.paste(img, _hero(sc, eyes=eyes), hero.get("x", 450), hero.get("y", 1340), hero.get("scale", 0.72))
    img.alpha_composite(A.vignette(215))
    return img, (1.0 + 0.09*t/sc["dur"], (W/2, 850))

# ---------------- sleep recorder app ----------------
def recorder(t, sc):
    """Phone playing a sleep recording. opts: stamp (time on the recording), speed (stamp seconds per second),
    speakers [{at, to, label, color}] (fractions of narration: loud waveform + who is talking), title."""
    o = sc["opts"]; f = _speech_frac(t, sc)
    img = Image.new("RGBA", (W, H), (6, 5, 12, 255))
    img.alpha_composite(A.glow([(140, 220, 940, 1320)], 80, (90, 110, 200), 0.35))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([130, 180, 950, 1330], radius=70, fill=(20, 20, 26))
    d.rounded_rectangle([155, 205, 925, 1305], radius=55, fill=(16, 16, 22))
    d.text((W/2, 270), o.get("title", "SLEEP RECORDER"), font=A.font(A.FONT_CAP, 50), anchor="mm", fill=(170, 170, 190))
    h, m, sec = [int(x) for x in o.get("stamp", "2:12:00").split(":")]
    tot = h*3600 + m*60 + sec + int(t*o.get("speed", 1))
    d.text((W/2, 390), f"{tot//3600}:{tot//60 % 60:02d}:{tot % 60:02d} AM", font=A.font(A.FONT_TITLE, 130), anchor="mm", fill=(255, 255, 255))
    sp = next((k for k in o.get("speakers", []) if k["at"] <= f < k.get("to", 9)), None)
    col = tuple(sp["color"]) if sp else (110, 130, 180)
    cy = 830
    for j in range(46):
        x = 185 + j*16
        if sp: a = 30 + 190*abs(math.sin(j*0.71 + t*13)*math.sin(j*0.23 - t*5))
        else: a = 10 + 26*(0.5 + 0.5*math.sin(t*1.6))*abs(math.sin(j*0.9 + t*2))
        d.rounded_rectangle([x, cy-a, x+9, cy+a], radius=4, fill=col)
    d.line([(W/2, 620), (W/2, 1040)], fill=(230, 60, 60), width=5)
    if sp:
        d.text((W/2, 1085), sp["label"], font=A.font(A.FONT_TITLE, 90), anchor="mm", fill=col, stroke_width=4, stroke_fill=(0, 0, 0))
    d.ellipse([W/2-70, 1150, W/2+70, 1280], fill=(235, 235, 245))
    d.rectangle([W/2-34, 1180, W/2-10, 1250], fill=(16, 16, 22)); d.rectangle([W/2+10, 1180, W/2+34, 1250], fill=(16, 16, 22))
    return img, (1.0 + 0.07*t/sc["dur"], (W/2, 850))

SCENES = dict(exterior=exterior, room=room, door=door, window=window, phone=phone, face=face, jumpscare=jumpscare, end=end,
              monitor=monitor, elevator=elevator, cab=cab, mirror=mirror, tracks=tracks, timeline=timeline, ice=ice, summit=summit, cave=cave, recorder=recorder)
from .nature import frog_scene, nature_end
SCENES.update(frog=frog_scene, nature_end=nature_end)
from .pop import pop, pop_end
SCENES.update(pop=pop, pop_end=pop_end)
