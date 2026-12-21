"""Bright "how/why" nature scenes (wood frog set). Same (t, sc) -> (image, camera) contract as scenes.py."""
import math, random
from PIL import Image, ImageDraw
from . import art as A
from .art import W, H

SKIN = (176, 118, 72); DARK = (64, 40, 30); BELLY = (232, 208, 164); ICE = (170, 220, 250)
CX, GY = 540, 1220   # frog centre x, ground line

def _f(t, sc): return (t - sc["lead"]) / max(0.01, sc["speech"])

def _bg(season):
    top, bot, ground = {"fall": ((96, 150, 190), (226, 190, 130), (104, 70, 44)),
                        "winter": ((40, 70, 120), (150, 190, 220), (228, 238, 248)),
                        "spring": ((100, 180, 235), (214, 240, 200), (86, 132, 62))}[season]
    img = A.gradient(top, bot)
    d = ImageDraw.Draw(img)
    d.ellipse([-300, GY - 90, W + 300, H + 500], fill=ground)
    return img

def _leaf(d, x, y, r, ang, col):
    pts = []
    for k in range(16):
        a = k/16*2*math.pi; rr = r*(1 if k % 2 == 0 else 0.82)
        px, py = rr*math.cos(a), rr*0.5*math.sin(a)
        pts.append((x + px*math.cos(ang) - py*math.sin(ang), y + px*math.sin(ang) + py*math.cos(ang)))
    d.polygon(pts, fill=col, outline=(60, 34, 20))
    d.line([(x - r*math.cos(ang), y - r*math.sin(ang)), (x + r*math.cos(ang), y + r*math.sin(ang))], fill=(70, 40, 22), width=4)

def _leaves(img, n, y0, y1, seed, x0=0, x1=W):
    d = ImageDraw.Draw(img); r = random.Random(seed)
    cols = [(180, 96, 36), (150, 66, 30), (196, 140, 50), (120, 80, 40)]
    for _ in range(n):
        _leaf(d, r.uniform(x0, x1), r.uniform(y0, y1), r.uniform(55, 100), r.uniform(-1, 1), r.choice(cols))

def _snow(img, t, n=110):
    d = ImageDraw.Draw(img); r = random.Random(3)
    for _ in range(n):
        x, y, s, v = r.uniform(0, W), r.uniform(0, H), r.uniform(4, 11), r.uniform(90, 220)
        y = (y + v*t) % H; x += 20*math.sin(t + y/200)
        d.ellipse([x-s, y-s, x+s, y+s], fill=(255, 255, 255))

def frog(eyes="open", frost=0.0, breathe=0.0):
    """800x620 front-view wood frog; frost 0..1 turns it icy blue."""
    mix = lambda c: tuple(int(a*(1-frost*0.75) + b*frost*0.75) for a, b in zip(c, ICE))
    def fn(d, s):
        o = dict(outline=DARK, width=7*s)
        for side in (-1, 1):
            X = lambda v: 400 + side*v
            box = lambda a, b, c, e: [min(X(a), X(c)), b, max(X(a), X(c)), e]
            A.E(d, s, box(120, 330, 375, 570), fill=mix((150, 96, 58)), **o)        # back legs
            for k in (-1, 0, 1):
                A.Ln(d, s, [(X(280), 540), (X(330 + k*50), 595)], 26, fill=mix(SKIN))
        A.E(d, s, [180 - breathe, 210, 620 + breathe, 560], fill=mix(SKIN), **o)
        A.E(d, s, [260, 370, 540, 555], fill=mix(BELLY))
        for side in (-1, 1):
            X = lambda v: 400 + side*v
            A.Ln(d, s, [(X(115), 440), (X(95), 570)], 52, fill=mix(SKIN))
            for k in (-1, 0, 1):
                A.Ln(d, s, [(X(95), 565), (X(95 + k*48), 608)], 22, fill=mix(SKIN))
        A.E(d, s, [170, 90, 630, 390], fill=mix(SKIN), **o)
        for side in (-1, 1):
            x = 400 + side*140
            A.E(d, s, [x-92, 40, x+92, 220], fill=mix(SKIN), **o)
            A.P(d, s, [(x - side*60, 140), (x + side*105, 120), (x + side*120, 215), (x - side*20, 190)], fill=mix(DARK))  # mask
            if eyes == "open":
                A.E(d, s, [x-58, 70, x+58, 186], fill=(236, 190, 70), outline=DARK, width=5*s)
                A.E(d, s, [x-34, 98, x+34, 160], fill=(18, 12, 10)); A.E(d, s, [x-22, 104, x-4, 122], fill=(255, 255, 255))
            else:
                A.Ln(d, s, [(x-55, 135), (x, 150), (x+55, 135)], 14, fill=DARK)
        for x in (370, 430): A.E(d, s, [x-9, 235, x+9, 250], fill=DARK)
        A.Ln(d, s, [(270, 290), (340, 322), (400, 328), (460, 322), (530, 290)], 12, fill=DARK)
    return A.sprite(800, 620, fn)

def _crystal(d, x, y, r, col=(235, 250, 255), w=8):
    for k in range(3):
        a = k*math.pi/3 + 0.2
        dx, dy = r*math.cos(a), r*math.sin(a)
        d.line([(x-dx, y-dy), (x+dx, y+dy)], fill=col, width=w)
        for sgn in (-1, 1):
            bx, by = x + sgn*dx*0.6, y + sgn*dy*0.6
            for off in (-0.7, 0.7):
                d.line([(bx, by), (bx + sgn*r*0.32*math.cos(a+off), by + sgn*r*0.32*math.sin(a+off))], fill=col, width=max(3, w//2))

def _chip(img, text, y=470, col=(20, 26, 40), size=80):
    d = ImageDraw.Draw(img); f = A.font(A.FONT_CAP, size); w = f.getlength(text) + 90
    d.rounded_rectangle([W/2 - w/2, y-75, W/2 + w/2, y+75], radius=75, fill=col, outline=(255, 255, 255), width=6)
    d.text((W/2, y), text, font=f, anchor="mm", fill=(255, 255, 255))

def _heart(d, x, y, s, col):
    d.ellipse([x-s, y-s*0.8, x+s*0.05, y+s*0.25], fill=col); d.ellipse([x-s*0.05, y-s*0.8, x+s, y+s*0.25], fill=col)
    d.polygon([(x-s*0.97, y-s*0.12), (x+s*0.97, y-s*0.12), (x, y+s)], fill=col)

def _cutaway(img, t, sc, o):
    """Big diagram of the frog's insides: ice, heart, lungs, liver, sugar."""
    f = _f(t, sc); d = ImageDraw.Draw(img)
    d.ellipse([110, 570, 970, 1330], fill=(244, 214, 170), outline=DARK, width=16)
    for side in (-1, 1):   # lungs
        x = CX + side*190
        d.ellipse([x-95, 690, x+95, 900], fill=(240, 150, 160), outline=(150, 60, 80), width=8)
    liver = (156, 66, 52)
    d.polygon([(250, 1010), (440, 920), (720, 950), (840, 1050), (690, 1150), (400, 1170)], fill=liver, outline=(90, 30, 24))
    beating = o.get("heart", "beat") == "beat" or (o.get("heart") == "stops" and f < 0.6) or (o.get("heart") == "starts" and f > 0.3)
    pulse = 1 + (0.18*max(0, math.sin(t*8))**4 if beating else 0)
    _heart(d, CX, 800, 85*pulse, (220, 40, 56) if beating else (130, 140, 170))
    ice = o.get("ice", 0.0)
    if ice:
        r = random.Random(9); n = int(34*ice*A.ease(min(1, f*1.3)))
        for k in range(n):
            a = k*2.399; rx, ry = 390*(0.9 - 0.2*r.random()), 345*(0.9 - 0.2*r.random())
            _crystal(d, CX + rx*math.cos(a), 950 + ry*math.sin(a), 30 + 26*r.random(), (90, 170, 235))
    if o.get("sugar"):
        r = random.Random(4)
        for k in range(90):
            a = r.uniform(0, 2*math.pi); dist = r.uniform(0.3, 1.0); ph = (f*1.1 - r.random()*0.6)
            if ph <= 0: continue
            p = A.ease(min(1, ph*1.8))
            x = 540 + (390*dist*math.cos(a))*p; y = 1040 + (-90 + 340*dist*math.sin(a))*p
            y = min(max(y, 620), 1290)
            d.regular_polygon((x, y, 17), 6, rotation=int(40*t + k*17), fill=(255, 250, 220), outline=(200, 140, 20))
    lab = o.get("label")
    if lab == "REBOOT": lab = "1. HEART" if f < 0.45 else ("2. BRAIN" if f < 0.72 else "3. LEGS")
    if lab: _chip(img, lab)

def frog_scene(t, sc):
    o = sc["opts"]; mode = o.get("mode", "sit"); f = _f(t, sc)
    season = o.get("season", "winter")
    img = _bg(season); zoom = 1.0 + 0.08*t/sc["dur"]
    if mode in ("sit", "hide", "freeze", "thaw", "hop"):
        frost = o.get("frost", 0.0)
        if mode == "freeze": frost = A.ease(f*1.2)
        if mode == "thaw": frost = 1 - A.ease((f - 0.1)*1.6)
        eyes = "open" if mode in ("sit", "hop") or (mode == "thaw" and f > 0.55) or (mode == "freeze" and f < 0.6) or mode == "hide" else "closed"
        still = mode == "freeze" or (mode == "thaw" and f < 0.55)
        by, x = GY + 90, CX
        if mode == "hop":
            p = A.ease((f - 0.2)*1.5); by -= 420*math.sin(math.pi*p); x += 330*p
        A.paste(img, frog(eyes, round(frost*12)/12, 0 if still else 8*math.sin(t*4)), x, by, 1.0)
        if mode == "hide":
            p = A.ease(f*1.4); d = ImageDraw.Draw(img); r = random.Random(8)
            cols = [(180, 96, 36), (150, 66, 30), (196, 140, 50)]
            for k in range(14):
                lx = r.uniform(120, 960); ly = r.uniform(1150, 1330) - (1 - p)*r.uniform(800, 1300)
                _leaf(d, lx, ly, r.uniform(70, 110), r.uniform(-1, 1) + (1-p)*3, r.choice(cols))
        if frost > 0.3:
            d = ImageDraw.Draw(img); r = random.Random(2)
            for k in range(int(16*frost)):
                _crystal(d, r.uniform(170, 910), r.uniform(720, 1240), r.uniform(22, 48), w=6)
    if mode == "cut":
        season = "winter"; _cutaway(img, t, sc, o)
    if mode == "cell":
        d = ImageDraw.Draw(img)
        for i, (x, y) in enumerate([(330, 760), (750, 880), (400, 1140)]):
            d.ellipse([x-200, y-180, x+200, y+180], fill=(250, 196, 204), outline=(160, 60, 90), width=14)
            d.ellipse([x-55, y-50, x+55, y+50], fill=(150, 80, 160))
            r = random.Random(i)
            for k in range(int(16*A.ease(f*1.5))):
                a = r.uniform(0, 6.28); rr = r.uniform(80, 145)
                d.regular_polygon((x + rr*math.cos(a), y + rr*math.sin(a), 18), 6, rotation=int(30*t), fill=(255, 250, 220), outline=(200, 140, 20))
        r = random.Random(5)
        for x, y in [(850, 620), (150, 960), (640, 1180), (920, 1160), (590, 640), (130, 620), (880, 1330)]:
            _crystal(d, x, y, 55 + 6*math.sin(t*3 + x), (255, 255, 255), 10)
        _chip(img, "SUGAR = ANTIFREEZE", 450, size=66)
    if mode == "stat":
        d = ImageDraw.Draw(img)
        A.paste(img, frog("closed", 1.0), CX, 1350, 0.6)
        d.text((W/2, 700), o["stat"], font=A.font(A.FONT_TITLE, 330), anchor="mm", fill=(255, 255, 255), stroke_width=14, stroke_fill=(20, 40, 80))
        _chip(img, o.get("note", ""), 940)
        if o.get("label"): _chip(img, o["label"], 430, (40, 80, 140), 66)
    if season == "winter" and mode not in ("cut", "cell"): _snow(img, t)
    if mode in ("sit", "hide", "hop", "freeze", "thaw"):
        if season == "fall": _leaves(img, 16, 1290, 1400, 6)
        if o.get("note"): _chip(img, o["note"], 560)
    if mode == "freeze" and o.get("heart_icon"):
        d = ImageDraw.Draw(img); _heart(d, CX, 590, 80, (130, 140, 170)); d.line([(430, 690), (650, 500)], fill=(230, 40, 50), width=20)
    return img, (zoom, (W/2, 1000))

def nature_end(t, sc):
    img = _bg("spring")
    A.paste(img, frog("open", 0.0, 8*math.sin(t*4)), CX, GY + 90, 1.0)
    d = ImageDraw.Draw(img)
    d.text((W/2, 1480), sc["opts"].get("cta", "Follow for more"), font=A.font(A.FONT_CAP, 62), anchor="mm",
           fill=(255, 255, 255), stroke_width=8, stroke_fill=(0, 0, 0))
    return img, (1.0, (W/2, H/2))
