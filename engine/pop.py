"""'pop' scenes: bright, glossy pseudo-3D cartoon look for educational Shorts.
Every shape is drawn as a flat mask, then 'inflated' (blurred height-map -> normals -> lighting) so it reads like
a soft 3D render. Same (t, sc) -> (image, camera) contract as scenes.py. Captions are drawn by build.py via pop_caption."""
import math, random
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from . import art as A
from .art import W, H

LIGHT = np.array([-0.45, -0.6, 0.66]); LIGHT /= np.linalg.norm(LIGHT)
_HV = LIGHT + np.array([0, 0, 1.0]); _HV /= np.linalg.norm(_HV)
YELLOW = (255, 214, 0)

# ---------------- 3D-ish shading ----------------
def mask(w, h, fn):
    im = Image.new("L", (w*2, h*2), 0); fn(ImageDraw.Draw(im), 2)
    return im.resize((w, h), Image.LANCZOS)

def inflate(m, color, blur=None, gloss=0.55, alpha=255):
    w, h = m.size
    b = blur or max(5, min(w, h)*0.2)
    from scipy.ndimage import gaussian_filter
    hm = gaussian_filter(np.asarray(m, dtype=np.float32)/255, b)
    hh = np.sqrt(np.clip(hm, 0, 1))*min(w, h)*0.5
    gy, gx = np.gradient(hh)
    nx, ny, nz = -gx, -gy, np.ones_like(hh)
    n = np.sqrt(nx*nx + ny*ny + nz*nz); nx /= n; ny /= n; nz /= n
    diff = np.clip(nx*LIGHT[0] + ny*LIGHT[1] + nz*LIGHT[2], 0, 1)
    spec = np.clip(nx*_HV[0] + ny*_HV[1] + nz*_HV[2], 0, 1)**36*gloss
    rim = (1 - nz)**2.2*0.5
    base = np.array(color[:3], dtype=np.float32)
    rgb = base[None, None, :]*(0.5 + 0.6*diff[..., None]) + spec[..., None]*255 + rim[..., None]*base[None, None, :]*0.5
    out = np.zeros((h, w, 4), dtype=np.uint8)
    out[..., :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    out[..., 3] = (np.asarray(m, dtype=np.float32)*alpha/255).astype(np.uint8)
    return Image.fromarray(out, "RGBA")

def shadow(w, h, a=90):
    im = Image.new("RGBA", (w*2, h*2), (0, 0, 0, 0))
    ImageDraw.Draw(im).ellipse([w*0.35, h*0.7, w*1.65, h*1.3], fill=(0, 0, 0, a))
    return im.filter(ImageFilter.GaussianBlur(h*0.12))

def tube(pts, r0, r1=None, size=(400, 400)):
    r1 = r0 if r1 is None else r1
    def fn(d, s):
        for k, (x, y) in enumerate(pts):
            u = k/(len(pts)-1); r = (r0 + (r1-r0)*u) if not callable(r0) else r0(u)
            d.ellipse([(x-r)*s, (y-r)*s, (x+r)*s, (y+r)*s], fill=255)
    return mask(size[0], size[1], fn)

def bez(p0, p1, p2, n=40):
    return [((1-t)**2*p0[0] + 2*(1-t)*t*p1[0] + t*t*p2[0], (1-t)**2*p0[1] + 2*(1-t)*t*p1[1] + t*t*p2[1]) for t in [i/(n-1) for i in range(n)]]

# ---------------- props ----------------
@lru_cache(None)
def prop(kind, color=None):
    if kind == "banana":
        pts = bez((40, 70), (60, 330), (300, 300), 50)
        m = tube(pts, lambda u: 8 + 42*math.sin(math.pi*min(1, u*1.05+0.02))**0.6, size=(360, 380))
        im = inflate(m, (252, 210, 40), blur=20)
        d = ImageDraw.Draw(im); d.ellipse([28, 52, 58, 82], fill=(96, 70, 30, 255))
        d.ellipse([288, 288, 312, 312], fill=(60, 40, 24, 255)); return im
    if kind == "heart":
        def fn(d, s):
            pts = []
            for i in range(120):
                t = i/120*2*math.pi
                pts.append(((200 + 12*16*math.sin(t)**3)*s*0.62 + 20*s, (190 - 12*(13*math.cos(t) - 5*math.cos(2*t) - 2*math.cos(3*t) - math.cos(4*t)))*s*0.62 + 20*s))
            d.polygon(pts, fill=255)
        return inflate(mask(330, 320, fn), (238, 56, 82), blur=26)
    if kind == "kidney":
        pts = bez((90, 60), (10, 200), (140, 330), 50)
        return inflate(tube(pts, lambda u: 52 - 14*abs(u-0.5), size=(300, 400)), (176, 62, 76), blur=24)
    if kind == "stomach":
        pts = bez((80, 60), (30, 300), (230, 280), 60)
        return inflate(tube(pts, lambda u: 26 + 62*math.sin(math.pi*min(1, u*0.9+0.1))**0.7, size=(360, 380)), (244, 150, 160), blur=26)
    if kind == "cube" or kind == "ice":
        col = (160, 222, 252) if kind == "ice" else (240, 240, 250)
        return inflate(mask(300, 300, lambda d, s: d.rounded_rectangle([30*s, 30*s, 270*s, 270*s], radius=48*s, fill=255)), col, blur=26, gloss=0.9, alpha=235 if kind == "ice" else 255)
    if kind == "lava":
        def fn(d, s):
            pts = [(20*s + i*s*14, (150 + 22*math.sin(i*0.9))*s) for i in range(0, 41)]
            d.polygon(pts + [(580*s, 290*s), (20*s, 290*s)], fill=255)
        return inflate(mask(600, 300, fn), (255, 96, 20), blur=22, gloss=0.7)
    if kind == "warning":
        im = inflate(mask(340, 320, lambda d, s: d.polygon([(170*s, 20*s), (320*s, 290*s), (20*s, 290*s)], fill=255)), (240, 60, 56), blur=24)
        d = ImageDraw.Draw(im); f = A.font(A.FONT_TITLE, 190); d.text((170, 205), "!", font=f, anchor="mm", fill=(255, 255, 255, 255)); return im
    if kind == "check":
        pts = bez((50, 170), (100, 250), (120, 250), 12) + bez((120, 250), (200, 140), (290, 60), 20)
        return inflate(tube(pts, 30, size=(340, 320)), (60, 190, 100), blur=16)
    if kind == "star":
        def fn(d, s):
            pts = [((170 + (150 if i % 2 == 0 else 66)*math.sin(i*math.pi/5))*s, (170 - (150 if i % 2 == 0 else 66)*math.cos(i*math.pi/5))*s) for i in range(10)]
            d.polygon(pts, fill=255)
        return inflate(mask(340, 340, fn), (255, 205, 40), blur=18)
    if kind == "drop":
        def fn(d, s):
            d.ellipse([60*s, 120*s, 240*s, 300*s], fill=255); d.polygon([(150*s, 20*s), (68*s, 190*s), (232*s, 190*s)], fill=255)
        return inflate(mask(300, 320, fn), (80, 170, 250), blur=24, gloss=0.9)
    if kind == "calendar":
        im = inflate(mask(380, 400, lambda d, s: d.rounded_rectangle([20*s, 30*s, 360*s, 380*s], radius=40*s, fill=255)), (248, 248, 252), blur=30, gloss=0.5)
        d = ImageDraw.Draw(im); d.rounded_rectangle([26, 36, 354, 120], radius=34, fill=(232, 64, 70, 255))
        d.ellipse([90, 18, 120, 48], fill=(70, 70, 90, 255)); d.ellipse([260, 18, 290, 48], fill=(70, 70, 90, 255))
        for r in range(3):
            for c in range(4): d.rounded_rectangle([54 + c*76, 150 + r*72, 98 + c*76, 196 + r*72], radius=10, fill=(120, 130, 160, 255) if (r, c) != (1, 2) else (232, 64, 70, 255))
        return im
    if kind == "clock":
        im = inflate(mask(380, 380, lambda d, s: d.ellipse([20*s, 20*s, 360*s, 360*s], fill=255)), (250, 250, 255), blur=34, gloss=0.6)
        d = ImageDraw.Draw(im)
        for k in range(12):
            a = k*math.pi/6; d.line([190 + 140*math.sin(a), 190 - 140*math.cos(a), 190 + 160*math.sin(a), 190 - 160*math.cos(a)], fill=(60, 60, 80, 255), width=9)
        d.line([190, 190, 190, 90], fill=(40, 40, 60, 255), width=14); d.line([190, 190, 260, 215], fill=(232, 64, 70, 255), width=11)
        d.ellipse([174, 174, 206, 206], fill=(40, 40, 60, 255)); return im
    if kind == "sun":
        def fn(d, s):
            pts = [((190 + (180 if i % 2 == 0 else 120)*math.sin(i*math.pi/12))*s, (190 - (180 if i % 2 == 0 else 120)*math.cos(i*math.pi/12))*s) for i in range(24)]
            d.polygon(pts, fill=255); d.ellipse([60*s, 60*s, 320*s, 320*s], fill=255)
        return inflate(mask(380, 380, fn), (255, 196, 40), blur=22, gloss=0.8)
    raise KeyError(kind)

@lru_cache(None)
def big_text(text, size, color):
    f = A.font(A.FONT_TITLE, size)
    bb = f.getbbox(text); tw, th = bb[2]-bb[0] + 80, bb[3]-bb[1] + 80
    def fn(d, s):
        ff = A.font(A.FONT_TITLE, size*s); d.text((40*s - bb[0]*s, 40*s - bb[1]*s), text, font=ff, fill=255)
    m = mask(tw, th, fn)
    face = inflate(m, color, blur=max(6, size*0.06), gloss=0.7)
    out = m.filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.GaussianBlur(1.5))
    base = Image.new("RGBA", (tw, th), (0, 0, 0, 0)); base.paste((20, 14, 40, 255), mask=out)
    sh = base.filter(ImageFilter.GaussianBlur(10)); full = Image.new("RGBA", (tw+30, th+40), (0, 0, 0, 0))
    full.alpha_composite(sh, (15, 34)); full.alpha_composite(base, (15, 15)); full.alpha_composite(face, (15, 15)); return full

# ---------------- character ----------------
SKIN = (255, 205, 160); SHIRT = (66, 120, 230); PANTS = (46, 54, 92)

@lru_cache(None)
def _limb(w, h, color):
    return inflate(mask(w, h, lambda d, s: d.rounded_rectangle([0, 0, w*s-1, h*s-1], radius=w/2*s, fill=255)), color, blur=w*0.3)

@lru_cache(None)
def _torso():
    return inflate(mask(300, 330, lambda d, s: d.rounded_rectangle([10*s, 10*s, 290*s, 320*s], radius=120*s, fill=255)), SHIRT, blur=46)

@lru_cache(None)
def _head(expr, look, blink, talk):
    w, h = 400, 400
    SK = (178, 226, 150) if expr == "sick" else SKIN
    base = inflate(mask(w, h, lambda d, s: d.ellipse([14*s, 14*s, 386*s, 386*s] if expr != "stuffed" else [4*s, 14*s, 396*s, 386*s], fill=255)), SK, blur=70, gloss=0.45)
    d = ImageDraw.Draw(base, "RGBA")
    lx = {"l": -10, "c": 0, "r": 10}[look]
    for ex in (140, 262):
        d.ellipse([ex-46, 150-54, ex+46, 150+54], fill=(255, 255, 255, 255), outline=(60, 40, 40, 255), width=3)
        if blink:
            d.rectangle([ex-48, 140, ex+48, 160], fill=SK + (255,)); d.line([ex-44, 152, ex+44, 152], fill=(50, 30, 30, 255), width=7)
        else:
            pr = 30 if expr in ("shock", "worry") else 26
            d.ellipse([ex+lx-pr, 156-pr, ex+lx+pr, 156+pr], fill=(32, 22, 30, 255)); d.ellipse([ex+lx-11, 144, ex+lx+3, 158], fill=(255, 255, 255, 255))
    by = {"happy": 82, "shock": 62, "worry": 90, "smug": 94, "think": 84}.get(expr, 84)
    if expr == "worry":
        d.line([88, by+6, 176, by-12], fill=(70, 40, 30, 255), width=12); d.line([224, by-12, 312, by+6], fill=(70, 40, 30, 255), width=12)
    elif expr == "smug":
        d.line([88, by, 176, by+10], fill=(70, 40, 30, 255), width=12); d.line([224, by-8, 312, by-8], fill=(70, 40, 30, 255), width=12)
    else:
        d.line([88, by+4, 176, by-6], fill=(70, 40, 30, 255), width=12); d.line([224, by-6, 312, by+4], fill=(70, 40, 30, 255), width=12)
    my = 292
    if expr == "stuffed":
        d.ellipse([60, 200, 190, 330], fill=(255, 190, 120, 90)); d.ellipse([210, 200, 340, 330], fill=(255, 190, 120, 90))
        d.line([170, my+6, 232, my+6], fill=(90, 24, 40, 255), width=10)
        d.ellipse([84, 236, 132, 272], fill=(255, 130, 130, 70)); return base
    if expr == "sick":
        d.arc([150, my, 250, my+40], 200, 340, fill=(60, 90, 40, 255), width=9)
        d.ellipse([84, 236, 132, 272], fill=(255, 130, 130, 0)); return base
    open_ = {0: 0, 1: 22, 2: 40}[talk] + (46 if expr == "shock" else 0)
    if expr == "shock" or open_ > 10:
        rw = 40 if expr == "shock" else 52
        d.ellipse([200-rw, my-6, 200+rw, my+max(26, open_)+6], fill=(90, 24, 40, 255)); d.ellipse([200-rw*0.6, my+max(26, open_)-14, 200+rw*0.6, my+max(26, open_)+4], fill=(240, 110, 120, 255))
    elif expr == "worry":
        d.arc([150, my, 250, my+44], 200, 340, fill=(90, 24, 40, 255), width=9)
    elif expr == "smug":
        d.arc([140, my-26, 270, my+20], 20, 150, fill=(90, 24, 40, 255), width=9)
    else:
        d.arc([140, my-34, 260, my+34], 20, 160, fill=(90, 24, 40, 255), width=10)
    d.ellipse([84, 236, 132, 272], fill=(255, 130, 130, 70)); d.ellipse([268, 236, 316, 272], fill=(255, 130, 130, 70))
    return base

def _paste_rot(img, spr, pivot, dest, ang):
    r = int(math.hypot(*spr.size)) + 4
    c = Image.new("RGBA", (r*2, r*2), (0, 0, 0, 0)); c.alpha_composite(spr, (r - pivot[0], r - pivot[1]))
    c = c.rotate(ang, resample=Image.BICUBIC)
    img.alpha_composite(c, (int(dest[0] - r), int(dest[1] - r)))

def draw_char(img, x, gy, scale, t, expr="happy", look="c", talk=False, pose="idle", flip=False, belly=1.0, hold=None):
    s = scale; bounce = math.sin(t*6.5)*(7 if pose == "idle" else 3)
    jump = abs(math.sin(t*7))*90*s if pose == "jump" else 0
    shake = math.sin(t*50)*9*s if pose == "shake" else 0
    x += shake; gy -= jump
    sh = shadow(int(260*s), int(60*s)); img.alpha_composite(sh, (int(x - sh.width/2), int(gy - sh.height*0.52)))
    lw = int(70*s)
    for dx in (-60, 60):
        l = _limb(70, 150, PANTS); l = l.resize((int(70*s), int(150*s)), Image.LANCZOS); img.alpha_composite(l, (int(x + dx*s - l.width/2), int(gy - l.height)))
    tor = _torso(); ty = gy - 120*s - 300*s + bounce*0.4*s
    torso = tor.resize((int(300*s*belly), int(330*s*(1 + 0.35*(belly-1))*(1 + 0.012*math.sin(t*6.5)))), Image.LANCZOS); img.alpha_composite(torso, (int(x - torso.width/2), int(ty)))
    ax = 138*s*belly**0.85
    arm = _limb(64, 230, SKIN).resize((int(64*s), int(230*s)), Image.LANCZOS)
    wave = (-130 + 25*math.sin(t*10)) if pose == "wave" else (-35 + 8*math.sin(t*3))
    cheer = (-165 + 10*math.sin(t*9)) if pose == "jump" else None
    shp = (int(arm.width/2), int(arm.width/2))
    _paste_rot(img, arm, shp, (x - ax, ty + 60*s), (cheer if cheer else 28 - 8*math.sin(t*3)))
    _paste_rot(img, arm, shp, (x + ax, ty + 60*s), (-cheer if cheer else wave if pose == "wave" else -28 + 8*math.sin(t*3)))
    blink = ((t + 0.4) % 3.3) < 0.12
    tk = (int(t*9) % 3) if (talk or hold) else 0
    head = _head(expr, look, blink, tk).resize((int(400*s), int(400*s)), Image.LANCZOS)
    tilt = 3*math.sin(t*2.2)
    hr = head.rotate(tilt, resample=Image.BICUBIC)
    hy = int(ty - hr.height*0.82 + bounce*s)
    img.alpha_composite(hr, (int(x - hr.width/2), hy))
    if hold:  # snack being chomped: banana swings from the hand up to the mouth
        ph = (t*4.2) % 1.0; k = A.ease(1 - abs(2*ph - 1))
        mx, my_ = x + 18*s, hy + hr.height*0.74
        hx, hy2 = x + ax + 70*s, ty + 40*s
        _put(img, prop(hold), hx + (mx - hx)*k, hy2 + (my_ - hy2)*k, 0.5*s*(1 - 0.35*max(0, k - 0.8)/0.2), -30 + 25*k)

# ---------------- backgrounds ----------------
THEMES = {"kitchen": ((255, 226, 130), (255, 150, 90), (222, 120, 70)),
          "body": ((255, 170, 190), (170, 110, 220), (150, 80, 190)),
          "calm": ((120, 220, 235), (70, 130, 230), (50, 100, 200)),
          "danger": ((255, 140, 80), (150, 40, 110), (110, 30, 90)),
          "lab": ((170, 240, 210), (80, 170, 230), (60, 140, 200)),
          "cold": ((200, 240, 255), (110, 170, 240), (150, 200, 245)),
          "hot": ((255, 210, 90), (240, 70, 40), (170, 40, 30)),
          "night": ((90, 70, 190), (30, 20, 90), (50, 36, 130))}

@lru_cache(None)
def _bg_base(theme):
    top, bot, floor = THEMES[theme]
    img = A.gradient(top, bot)
    d = ImageDraw.Draw(img, "RGBA")
    d.rectangle([0, 1180, W, H], fill=floor + (255,))
    pl = Image.new("RGBA", (W, H), (0, 0, 0, 0)); dp = ImageDraw.Draw(pl)
    for k in range(9):  # floor planks for depth
        y = 1180 + k*k*9 + k*12
        dp.line([0, y, W, y], fill=(0, 0, 0, 34), width=3)
    img.alpha_composite(pl)
    sh = Image.new("RGBA", (W, 160), (0, 0, 0, 0)); d2 = ImageDraw.Draw(sh)
    for i in range(160): d2.line([0, i, W, i], fill=(0, 0, 0, int(60*(1 - i/160))))
    img.alpha_composite(sh, (0, 1180)); return img

def bg(theme, t):
    img = _bg_base(theme).copy()
    rnd = random.Random(sum(map(ord, theme)))
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for k in range(9):
        x = rnd.randint(0, W); y = rnd.randint(150, 1100); r = rnd.randint(70, 190)
        x += math.sin(t*0.4 + k)*26; y += math.cos(t*0.5 + k*1.7)*20
        d.ellipse([x-r, y-r, x+r, y+r], fill=(255, 255, 255, 26))
    img.alpha_composite(lay.filter(ImageFilter.GaussianBlur(6))); return img

def _back(x):  # overshoot ease for pop-in
    x = max(0.0, min(1.0, x)); c1 = 2.2; c3 = c1 + 1
    return 1 + c3*(x-1)**3 + c1*(x-1)**2

def _put(img, spr, cx, cy, s=1.0, rot=0.0, alpha=1.0):
    if s != 1.0: spr = spr.resize((max(1, int(spr.width*s)), max(1, int(spr.height*s))), Image.LANCZOS)
    if rot: spr = spr.rotate(rot, resample=Image.BICUBIC, expand=True)
    if alpha < 1: spr = spr.copy(); spr.putalpha(spr.getchannel("A").point(lambda v: int(v*alpha)))
    img.alpha_composite(spr, (int(cx - spr.width/2), int(cy - spr.height/2)))

# ---------------- scene ----------------
def pop(t, sc):
    o = sc["opts"]; theme = o.get("theme", "calm")
    img = bg(theme, t)
    ch = o.get("char")
    talking = ch is not None and sc["speech"] > 0 and sc["lead"] <= t <= sc["lead"] + sc["speech"]
    for it in o.get("items", []):
        at = it.get("at", 0.0); p = _back((t - at)/0.35)
        if t < at: continue
        n = it.get("n", 1)
        for j in range(n):
            if it.get("fall"):
                fy = min(1.0, max(0.0, (t - at - j*0.06)/0.45)); yy = it["y"] + it.get("dy", 0)*j - (1-fy**2)*900
                if t - at - j*0.06 < 0: continue
                pp = 1.0
            else:
                yy = it["y"] + it.get("dy", 0)*j; pp = p
            xx = it["x"] + it.get("dx", 0)*j
            bob = 14*math.sin(t*3 + j + it["x"]*0.01) if it.get("anim", "bob") == "bob" else 0
            rot = it.get("rot", 0) + (t*60 if it.get("anim") == "spin" else 7*math.sin(t*2.4 + j))
            sp = prop(it["k"])
            gs = 1.0
            if it.get("anim") == "pulse": gs = 1 + 0.12*math.exp(-((t*1.7) % 1.0)*7)
            if it.get("anim") == "grow": gs = 1 + it.get("g", 0.4)*min(1, t/max(1, sc["dur"]))
            sh = shadow(int(sp.width*0.5*it.get("s", 1)), 40, 70)
            img.alpha_composite(sh, (int(xx - sh.width/2), int(it.get("ground", 1190) + j*it.get("dy", 0)*0 - sh.height/2))) if it.get("ground") else None
            _put(img, sp, xx, yy + bob, it.get("s", 1.0)*gs*max(0.01, pp), 0 if it.get("anim") in ("pulse", "grow") else rot)
    if ch:
        bl = ch.get("belly", 1.0)
        if "belly_to" in ch: bl = bl + (ch["belly_to"] - bl)*A.ease(t/max(1, sc["dur"]))
        draw_char(img, ch.get("x", 540), ch.get("y", 1290), ch.get("s", 1.0), t, ch.get("expr", "happy"), ch.get("look", "c"), talking, ch.get("pose", "idle"), belly=bl, hold=ch.get("hold"))
    cn = o.get("counter")
    if cn and t >= cn.get("at", 0.0):
        u = A.ease((t - cn.get("at", 0.0))/cn.get("dur", 1.5)); val = cn["from"] + (cn["to"] - cn["from"])*u
        frac = val - int(val); pulse = 1 + 0.14*(1 - frac)**3 if u < 1 else 1.0
        spr = big_text(str(int(val)), cn.get("size", 330), tuple(cn.get("color", YELLOW)))
        _put(img, spr, 540, cn.get("y", 330), pulse, 2*math.sin(t*9))
        if cn.get("label"): _put(img, big_text(cn["label"], 90, (255, 255, 255)), 540, cn.get("y", 330) + cn.get("ldy", 200))
    b = o.get("big")
    if b:
        p = _back((t - b.get("at", 0.0))/0.3)
        if t >= b.get("at", 0.0):
            spr = big_text(b["text"], b.get("size", 260), tuple(b.get("color", YELLOW)))
            _put(img, spr, 540, b.get("y", 480) + 8*math.sin(t*4), b.get("s", 1.0)*max(0.01, p), 2.5*math.sin(t*2))
            if b.get("sub"):
                sp = big_text(b["sub"], b.get("sub_size", 90), (255, 255, 255))
                _put(img, sp, 540, b.get("y", 480) + b.get("sub_dy", 190), max(0.01, _back((t - b.get("at", 0) - 0.12)/0.3)))
    punch = 0.07*max(0, 1 - t/0.22) + 0.025*max(0, 1 - (t % 1.2)/0.16)
    zoom = 1.0 + o.get("push", 0.07)*t/max(1, sc["dur"]) + punch
    return img, (zoom, (540 + o.get("pan", 0)*t/max(1, sc["dur"]), 960))

def pop_end(t, sc):
    o = sc["opts"]
    sc2 = dict(sc); sc2["opts"] = dict(theme=o.get("theme", "calm"), char=dict(x=540, y=1420, s=1.15, expr="happy", pose="wave"),
                                       big=dict(text=o.get("cta", "FOLLOW!"), y=300, size=230, color=[255, 214, 0], sub=o.get("sub", "FOR MORE FACTS"), sub_dy=200))
    return pop(t, sc2)

# ---------------- kinetic captions ----------------
def pop_caption(img, sc, t):
    from .build import chunks
    ts = t - sc["lead"]
    if not sc["text"] or ts < 0 or ts > sc["speech"] + 0.25 or sc["kind"] == "pop_end": return
    cs = chunks(sc["text"], 3); tot = sum(len(c) + 3 for c in cs); acc = 0.0; cur = cs[-1]; c0 = 0.0; span = 1.0
    for c in cs:
        sp = (len(c) + 3)/tot*sc["speech"]
        if ts < acc + sp: cur, c0, span = c, acc, sp; break
        acc += sp
    else: c0, span = acc - (len(cs[-1]) + 3)/tot*sc["speech"], (len(cs[-1]) + 3)/tot*sc["speech"]
    words = cur.upper().split(); lens = [len(w) + 1 for w in words]; frac = (ts - c0)/max(0.01, span)
    k = 0; cum = 0
    for i, l in enumerate(lens):
        cum += l/sum(lens)
        if frac <= cum: k = i; break
        k = i
    pe = A.ease((ts - c0)/0.12); size = int(118*(0.8 + 0.2*pe))
    f = A.font(A.FONT_TITLE, size)
    full = " ".join(words)
    while f.getlength(full) > W - 90 and size > 60: size -= 6; f = A.font(A.FONT_TITLE, size)
    d = ImageDraw.Draw(img); x = W/2 - f.getlength(full)/2; y = 1420
    for i, w in enumerate(words):
        col = YELLOW if i == k else (255, 255, 255)
        d.text((x + 4, y + 8), w, font=f, anchor="lm", fill=(0, 0, 0, 120), stroke_width=14, stroke_fill=(0, 0, 0, 120))
        d.text((x, y), w, font=f, anchor="lm", fill=col, stroke_width=13, stroke_fill=(24, 14, 40))
        x += f.getlength(w + " ")
