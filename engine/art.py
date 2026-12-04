"""Drawing library: creepy-cute cartoon characters, settings and props.
All sizes are for a 1080x1920 vertical frame. Sprites are drawn at 2x and downsampled."""
import math, os, random
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1080, 1920, 30
SS = 2
_G = "/usr/share/fonts/truetype/google-fonts"
FONT_CAP = f"{_G}/Poppins-Bold.ttf"
_anton = f"{_G}/ofl/anton"
FONT_TITLE = os.path.join(_anton, [f for f in os.listdir(_anton) if f.endswith(".ttf")][0])

@lru_cache(None)
def font(path, size): return ImageFont.truetype(path, size)

# ---------------- palette ----------------
SKY_TOP = (8, 7, 24); SKY_BOT = (40, 26, 64)
TREE_FAR = (28, 22, 54); TREE_NEAR = (18, 14, 38); TREE_FRONT = (10, 8, 24)
GLOW = (255, 214, 102); EYE = (255, 225, 90); RED_EYE = (255, 60, 50); ORANGE_EYE = (255, 150, 40)
WALL = (38, 30, 60); WALL2 = (50, 40, 78); FLOOR = (28, 19, 24)
WOOD = (92, 60, 44); WOOD2 = (72, 46, 34)
SKINS = [(236, 214, 196), (214, 172, 140), (160, 112, 84), (110, 76, 58)]
HAIRS = [(40, 28, 40), (110, 70, 40), (200, 160, 90), (150, 50, 40), (196, 196, 210)]
SHIRTS = [(78, 112, 168), (168, 70, 80), (80, 140, 100), (200, 150, 60), (120, 90, 160), (60, 60, 70)]

def rgba(c, a=255): return tuple(c[:3]) + (a,)
def ease(x): x = max(0.0, min(1.0, x)); return x*x*(3-2*x)

# ---------------- primitives ----------------
def sprite(w, h, fn):
    im = Image.new("RGBA", (w*SS, h*SS), (0, 0, 0, 0))
    fn(ImageDraw.Draw(im), SS)
    return im.resize((w, h), Image.LANCZOS)

def E(d, s, b, **k): d.ellipse([v*s for v in b], **k)
def R(d, s, b, r=0, **k): d.rounded_rectangle([v*s for v in b], radius=r*s, **k)
def P(d, s, pts, **k): d.polygon([(x*s, y*s) for x, y in pts], **k)
def Ln(d, s, pts, w, **k): d.line([(x*s, y*s) for x, y in pts], width=max(1, int(w*s)), **k)

def glow(shapes, radius, color, strength=1.0, size=(W, H)):
    im = Image.new("RGBA", size, (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for b in shapes: d.ellipse(b, fill=rgba(color, int(255*strength)))
    return im.filter(ImageFilter.GaussianBlur(radius))

def gradient(top, bot, w=W, h=H):
    a = np.linspace(0, 1, h)[:, None, None]
    arr = np.array(top)[None, None, :]*(1-a) + np.array(bot)[None, None, :]*a
    return Image.fromarray(np.repeat(arr, w, axis=1).astype(np.uint8), "RGB").convert("RGBA")

def paste(img, spr, cx, by, scale=1.0, alpha=1.0, flip=False):
    if flip: spr = spr.transpose(Image.FLIP_LEFT_RIGHT)
    if scale != 1.0: spr = spr.resize((max(1, int(spr.width*scale)), max(1, int(spr.height*scale))), Image.LANCZOS)
    if alpha < 1.0:
        spr = spr.copy(); a = spr.getchannel("A").point(lambda v: int(v*alpha)); spr.putalpha(a)
    img.alpha_composite(spr, (int(cx - spr.width/2), int(by - spr.height)))

# ---------------- people ----------------
@lru_cache(None)
def person(age="kid", skin=0, hair=0, shirt=0, eyes="open", look=0, view="front", glasses=False):
    """age: kid|teen|adult|elder. eyes: open|scared|closed|empty. look: pupil x offset -1..1."""
    sk = SKINS[skin % 4]; hr = HAIRS[hair % 5] if age != "elder" else HAIRS[4]; sh = SHIRTS[shirt % 6]
    tall = {"kid": 1.0, "teen": 1.25, "adult": 1.45, "elder": 1.35}[age]
    bh = int(170*tall)  # body height
    Wd, Hd = 300, 270 + bh + 40
    def fn(d, s):
        top = 250
        if view == "back":
            R(d, s, (60, top-20, 240, top+bh), r=60, fill=sh)
            E(d, s, (20, 10, 280, 260), fill=hr)
            E(d, s, (0, 120, 40, 180), fill=sk); E(d, s, (260, 120, 300, 180), fill=sk)
            if age == "elder": E(d, s, (105, -25, 195, 55), fill=hr)
            return
        # body + legs
        R(d, s, (95, top+bh-30, 130, top+bh+30), r=12, fill=(30, 26, 44)); R(d, s, (170, top+bh-30, 205, top+bh+30), r=12, fill=(30, 26, 44))
        if age == "elder":
            P(d, s, [(100, top), (200, top), (250, top+bh), (50, top+bh)], fill=sh)
        else:
            R(d, s, (70, top, 230, top+bh), r=50, fill=sh)
            if age == "kid":
                for y in range(top+20, top+bh, 34): R(d, s, (70, y, 230, y+14), r=6, fill=tuple(min(255, c+30) for c in sh))
        # head
        E(d, s, (20, 20, 280, 270), fill=sk)
        if age == "elder":
            E(d, s, (15, 10, 285, 110), fill=hr); E(d, s, (105, -25, 195, 55), fill=hr)
        elif age == "teen" or age == "adult":
            E(d, s, (15, 5, 285, 105), fill=hr)
            if hair % 2: R(d, s, (10, 60, 55, 230), r=20, fill=hr); R(d, s, (245, 60, 290, 230), r=20, fill=hr)
        else:
            P(d, s, [(110, 30), (150, -5), (160, 28), (195, 8), (190, 45)], fill=hr); E(d, s, (60, 15, 240, 80), fill=hr)
        if age == "kid": E(d, s, (50, 175, 90, 200), fill=(240, 170, 170)); E(d, s, (210, 175, 250, 200), fill=(240, 170, 170))
        # eyes
        if eyes == "closed":
            for cx in (100, 200): Ln(d, s, [(cx-28, 140), (cx+28, 140)], 7, fill=(20, 20, 30))
        elif eyes == "empty":
            for cx in (100, 200): E(d, s, (cx-34, 100, cx+34, 180), fill=(8, 6, 12))
        else:
            sc = 1.15 if eyes == "scared" else 1.0
            ex, ey = 34*sc, 42*sc; pr = 10 if eyes == "scared" else 19
            for cx in (100, 200):
                E(d, s, (cx-ex, 140-ey, cx+ex, 140+ey), fill=(255, 255, 255))
                px = cx + look*14
                E(d, s, (px-pr, 140-pr, px+pr, 140+pr), fill=(15, 12, 25))
                E(d, s, (px-pr*0.5-4, 140-pr*0.6-4, px-pr*0.5+4, 140-pr*0.6+4), fill=(255, 255, 255))
        if glasses or age == "elder":
            for cx in (100, 200): E(d, s, (cx-38, 104, cx+38, 176), outline=(40, 30, 50), width=6*s)
            Ln(d, s, [(138, 140), (162, 140)], 6, fill=(40, 30, 50))
        # mouth
        if eyes in ("scared",): E(d, s, (135, 205, 165, 245), fill=(60, 20, 30))
        elif eyes == "empty": d.arc([115*s, 190*s, 185*s, 240*s], 10, 170, fill=(8, 6, 12), width=6*s)
        else: d.arc([135*s, 195*s, 165*s, 220*s], 20, 160, fill=(60, 20, 30), width=5*s)
    return sprite(Wd, Hd, fn)

# ---------------- creatures ----------------
@lru_cache(None)
def creature(kind="tall", grin=0.0, outfit=0, eyes_on=True, eye_color="yellow", hat=False):
    """kind: tall (long-limbed figure), crawler (on all fours), faceless (no face, just a smile), shadow (silhouette).
    outfit: 0 none, 1 pink nightgown, 2 torn suit, 3 white sheet dress. hat: wide-brimmed hat (not for crawler)."""
    if hat and kind != "crawler":
        base = creature(kind, grin, outfit, eyes_on, eye_color, False).copy()
        def hfn(d, s):
            R(d, s, (135, 0, 295, 100), r=18, fill=(4, 3, 8))
            E(d, s, (20, 72, 410, 128), fill=(4, 3, 8))
        def horns(d, s):
            P(d, s, [(125, 120), (95, 45), (130, 48), (178, 76)], fill=(8, 6, 14))
            P(d, s, [(305, 120), (335, 45), (300, 48), (252, 76)], fill=(8, 6, 14))
        if hat == "horns": hfn = horns
        base.alpha_composite(sprite(430, 1090, hfn)); return base
    k = (8, 6, 14); ec = {"yellow": EYE, "red": RED_EYE, "orange": ORANGE_EYE}.get(eye_color, (240, 240, 255))
    if kind == "demon":
        # Dover-Demon-like: huge melon head, no mouth or nose, thin pale limbs, long fingers. Eyes at the standard spots.
        sk = (214, 160, 140); sk2 = (176, 120, 104)
        def fn(d, s):
            Ln(d, s, [(195, 560), (175, 820), (180, 1075)], 16, fill=sk2); Ln(d, s, [(235, 560), (255, 820), (250, 1075)], 16, fill=sk2)
            R(d, s, (180, 340, 250, 600), r=30, fill=sk)
            for side in (-1, 1):
                x0 = 215 + side*30
                Ln(d, s, [(x0, 360), (215 + side*120, 620), (215 + side*135, 880)], 12, fill=sk)
                for dx in (-16, -5, 6, 17): Ln(d, s, [(215 + side*135, 875), (215 + side*135 + dx*1.6, 975)], 5, fill=sk)
            R(d, s, (200, 290, 230, 350), r=10, fill=sk)
            E(d, s, (40, 20, 390, 320), fill=sk); E(d, s, (60, 30, 370, 180), fill=(226, 176, 156))
            if eyes_on:
                E(d, s, (140, 130, 205, 195), fill=ec); E(d, s, (225, 130, 290, 195), fill=ec)
        return sprite(430, 1090, fn)
    if kind == "crawler":
        def fn(d, s):
            for x0, x1 in ((80, 40), (200, 160), (420, 470), (540, 590)):
                Ln(d, s, [(x0+60, 170), (x1+20, 90), (x1, 300)], 18, fill=k)
            E(d, s, (60, 120, 620, 260), fill=k)
            E(d, s, (560, 60, 760, 260), fill=k)
            if eyes_on:
                E(d, s, (600, 120, 640, 160), fill=ec); E(d, s, (670, 120, 710, 160), fill=ec)
            if grin > 0:
                gw = 30+50*grin; d.chord([(660-gw)*s, 180*s, (660+gw)*s, (205+30*grin)*s], 0, 180, fill=(245, 240, 230))
        return sprite(780, 320, fn)
    def fn(d, s):
        R(d, s, (170, 820, 195, 1080), r=10, fill=k); R(d, s, (235, 820, 260, 1080), r=10, fill=k)
        if outfit == 1:
            P(d, s, [(150, 360), (280, 360), (360, 860), (70, 860)], fill=(222, 146, 180))
            for x in range(70, 360, 36): E(d, s, (x, 838, x+40, 880), fill=(190, 112, 150))
        elif outfit == 2:
            P(d, s, [(140, 360), (290, 360), (300, 840), (130, 840)], fill=(40, 40, 52))
            P(d, s, [(200, 360), (230, 360), (215, 520)], fill=(200, 200, 200)); P(d, s, [(210, 380), (220, 380), (215, 470)], fill=(140, 20, 30))
        elif outfit == 3:
            P(d, s, [(150, 360), (280, 360), (380, 900), (50, 900)], fill=(220, 220, 228))
            for x in range(50, 380, 30): P(d, s, [(x, 890), (x+15, 930), (x+30, 890)], fill=(220, 220, 228))
        else:
            R(d, s, (150, 360, 280, 840), r=40, fill=k)
        Ln(d, s, [(155, 380), (90, 700), (80, 960)], 22, fill=k); Ln(d, s, [(275, 380), (340, 700), (350, 960)], 22, fill=k)
        for cx in (80, 350):
            for dx in (-14, 0, 14): Ln(d, s, [(cx, 950), (cx+dx*1.4, 1010)], 7, fill=k)
        R(d, s, (195, 250, 235, 380), r=12, fill=k)
        head_col = (226, 222, 214) if kind == "faceless" else k
        E(d, s, (110, 60, 320, 300), fill=head_col)
        if kind != "faceless" and eyes_on:
            E(d, s, (145, 135, 200, 190), fill=ec); E(d, s, (230, 135, 285, 190), fill=ec)
            E(d, s, (166, 152, 180, 175), fill=(30, 10, 0)); E(d, s, (251, 152, 265, 175), fill=(30, 10, 0))
        if grin > 0:
            gw = 40 + 70*grin; gh = 12 + 40*grin
            mouth = (20, 8, 12) if kind == "faceless" else (245, 240, 230)
            d.chord([(215-gw)*s, (215-gh*0.3)*s, (215+gw)*s, (215+gh)*s], 0, 180, fill=mouth)
            n = 8
            for j in range(1, n):
                x = 215-gw + 2*gw*j/n
                Ln(d, s, [(x, 215), (x, 215+gh*0.6)], 3, fill=(245, 240, 230) if kind == "faceless" else (40, 30, 30))
    return sprite(430, 1090, fn)

# ---------------- props ----------------
@lru_cache(None)
def door(scratches=0.0, open_=0.0, color=0):
    wood = [(92, 60, 44), (60, 70, 90), (110, 40, 40)][color % 3]; wood2 = tuple(int(c*0.78) for c in wood)
    def fn(d, s):
        R(d, s, (0, 0, 640, 1180), r=10, fill=(36, 24, 20))
        if open_ > 0:
            R(d, s, (30, 30, 610, 1180), r=8, fill=(4, 3, 8))
            x1 = 30 + 580*(1-open_)
            P(d, s, [(30, 30), (x1, 60), (x1, 1150), (30, 1180)], fill=wood)
            return
        R(d, s, (30, 30, 610, 1180), r=8, fill=wood)
        for x in range(30, 610, 116): Ln(d, s, [(x, 30), (x, 1180)], 5, fill=wood2)
        R(d, s, (80, 110, 560, 520), r=16, outline=wood2, width=10*s); R(d, s, (80, 620, 560, 1100), r=16, outline=wood2, width=10*s)
        E(d, s, (480, 560, 540, 620), fill=(214, 170, 80)); E(d, s, (492, 572, 512, 592), fill=(250, 220, 140))
        E(d, s, (300, 260, 340, 300), fill=(20, 14, 12))
        for j in range(3):
            prog = max(0, min(1, scratches*3 - j))
            if prog > 0:
                x0 = 200 + j*55
                Ln(d, s, [(x0, 700), (x0+60*prog, 700+260*prog)], 14, fill=(30, 18, 14))
                Ln(d, s, [(x0+4, 704), (x0+4+56*prog, 704+250*prog)], 5, fill=(150, 110, 80))
    return sprite(640, 1180, fn)

@lru_cache(None)
def house(lit=1.0):
    def fn(d, s):
        R(d, s, (60, 220, 440, 520), r=12, fill=(58, 44, 72))
        P(d, s, [(30, 240), (250, 40), (470, 250)], fill=(34, 24, 44))
        R(d, s, (320, 70, 370, 170), r=4, fill=(40, 30, 50))
        R(d, s, (205, 360, 295, 520), r=40, fill=(30, 20, 26))
        c = tuple(int(v*lit + 30*(1-lit)) for v in GLOW)
        for x in (95, 325):
            R(d, s, (x, 290, x+80, 370), r=8, fill=c)
            Ln(d, s, [(x+40, 290), (x+40, 370)], 5, fill=(58, 44, 72)); Ln(d, s, [(x, 330), (x+80, 330)], 5, fill=(58, 44, 72))
    return sprite(500, 540, fn)

@lru_cache(None)
def bed():
    def fn(d, s):
        R(d, s, (0, 120, 60, 420), r=10, fill=WOOD2); R(d, s, (40, 220, 640, 360), r=20, fill=(90, 80, 130))
        R(d, s, (60, 180, 200, 250), r=30, fill=(230, 230, 240)); R(d, s, (180, 200, 640, 300), r=30, fill=(120, 100, 170))
        R(d, s, (60, 360, 90, 420), r=6, fill=WOOD2); R(d, s, (590, 360, 620, 420), r=6, fill=WOOD2)
    return sprite(660, 430, fn)

@lru_cache(None)
def closet(open_=0.0):
    def fn(d, s):
        R(d, s, (0, 0, 420, 900), r=10, fill=(60, 40, 34))
        R(d, s, (20, 20, 400, 880), r=6, fill=(4, 3, 8))
        gap = 180*open_
        R(d, s, (20, 20, 210-gap, 880), r=6, fill=WOOD); R(d, s, (210+gap, 20, 400, 880), r=6, fill=WOOD)
        E(d, s, (180-gap, 440, 200-gap, 460), fill=(214, 170, 80)); E(d, s, (220+gap, 440, 240+gap, 460), fill=(214, 170, 80))
    return sprite(420, 900, fn)

def trees(color, base_y, count, hmin, hmax, seed, clear=None):
    r = random.Random(seed)
    im = Image.new("RGBA", (W*SS, H*SS), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for _ in range(count):
        x = r.randint(-100, W+100)
        if clear: x = r.choice([r.randint(-150, clear[0]), r.randint(clear[1], W+150)])
        h = r.randint(hmin, hmax); w = h*0.28
        for tier in range(4):
            ty = base_y - h + tier*h*0.22; tw = w*(0.45+tier*0.18)
            d.polygon([(x*SS, ty*SS), ((x-tw)*SS, (ty+h*0.32)*SS), ((x+tw)*SS, (ty+h*0.32)*SS)], fill=color)
        d.rectangle([(x-12)*SS, (base_y-h*0.1)*SS, (x+12)*SS, (base_y+40)*SS], fill=color)
    d.rectangle([0, base_y*SS, W*SS, H*SS], fill=color)
    return im.resize((W, H), Image.LANCZOS)

@lru_cache(None)
def night_sky(seed=1, moon=True, red=False):
    top, bot = ((30, 4, 8), (80, 16, 24)) if red else (SKY_TOP, SKY_BOT)
    bg = gradient(top, bot); d = ImageDraw.Draw(bg); r = random.Random(seed)
    for _ in range(90):
        x, y, rr = r.randint(0, W), r.randint(0, 900), r.choice([1, 1, 2, 2, 3])
        d.ellipse([x-rr, y-rr, x+rr, y+rr], fill=(220, 220, 255, r.randint(90, 220)))
    if moon:
        mc = (230, 120, 110) if red else (232, 230, 214)
        bg.alpha_composite(glow([(720, 160, 960, 400)], 60, mc, 0.5))
        d.ellipse([750, 190, 930, 370], fill=mc)
    return bg

@lru_cache(None)
def interior(kind="living", seed=0):
    walls = {"living": (WALL, (24, 18, 40)), "bedroom": ((34, 36, 66), (18, 18, 36)), "hallway": ((44, 34, 50), (14, 10, 18)),
             "basement": ((40, 40, 44), (10, 10, 12)), "kitchen": ((40, 50, 54), (16, 20, 22))}[kind]
    img = gradient(*walls); d = ImageDraw.Draw(img)
    if kind == "hallway":
        # one-point perspective corridor
        vx, vy = W/2, 900
        d.polygon([(0, 0), (W, 0), (vx+110, vy-160), (vx-110, vy-160)], fill=(26, 20, 32))
        d.polygon([(0, H), (W, H), (vx+110, vy+160), (vx-110, vy+160)], fill=FLOOR)
        d.polygon([(0, 0), (vx-110, vy-160), (vx-110, vy+160), (0, H)], fill=(40, 30, 48))
        d.polygon([(W, 0), (vx+110, vy-160), (vx+110, vy+160), (W, H)], fill=(36, 27, 44))
        d.rectangle([vx-110, vy-160, vx+110, vy+160], fill=(4, 3, 8))
        for k in range(1, 6):
            f = k/6; x = vx - 110 - (vx-110)*f*0;
            xl = (vx-110)*(1-f**0.6); yl0 = (vy-160)*(1-f**0.6); yl1 = vy+160 + (H-vy-160)*(f**0.6)
            d.line([(xl, yl0+ (0)), (xl, yl1)], fill=(30, 22, 38), width=6)
            xr = W - xl; d.line([(xr, yl0), (xr, yl1)], fill=(28, 20, 36), width=6)
        return img
    for x in range(0, W, 135): d.rectangle([x, 0, x+6, 1500], fill=tuple(c+10 for c in walls[0]))
    d.rectangle([0, 1500, W, H], fill=FLOOR)
    for y in range(1500, H, 70): d.line([(0, y), (W, y)], fill=(44, 30, 34), width=4)
    if kind == "basement":
        for y in range(0, 1500, 90):
            off = 0 if (y//90) % 2 else 70
            for x in range(-off, W, 140): d.rectangle([x, y, x+134, y+84], outline=(28, 28, 32), width=5)
    return img

@lru_cache(None)
def fog_tex(seed, alpha=110):
    r = np.random.default_rng(seed)
    im = Image.fromarray((r.random((24, 40))*255).astype(np.uint8), "L").resize((W*2, 700), Image.BICUBIC).filter(ImageFilter.GaussianBlur(40))
    a = np.clip((np.asarray(im).astype(np.float32)/255-0.35)*2.2, 0, 1)*np.sin(np.linspace(0, np.pi, 700))[:, None]
    out = np.zeros((700, W*2, 4), np.uint8); out[..., :3] = (150, 140, 190); out[..., 3] = (a*alpha).astype(np.uint8)
    return Image.fromarray(out, "RGBA")

def add_fog(img, t, y, speed=40, seed=1, alpha=110):
    tex = fog_tex(seed, alpha); off = int((t*speed) % W)
    img.alpha_composite(tex.crop((off, 0, off+W, tex.height)), (0, int(y)))

@lru_cache(None)
def vignette(strength=230):
    y, x = np.mgrid[0:H, 0:W]
    dd = np.sqrt(((x-W/2)/(W*0.62))**2 + ((y-H/2)/(H*0.58))**2)
    v = np.zeros((H, W, 4), np.uint8); v[..., 3] = (np.clip((dd-0.5)*1.7, 0, 1)*strength).astype(np.uint8)
    return Image.fromarray(v, "RGBA")

@lru_cache(None)
def grain(k):
    g = np.random.default_rng(k).normal(0, 1, (H//2, W//2))
    return Image.fromarray(np.clip(128 + g*14, 0, 255).astype(np.uint8), "L").resize((W, H), Image.NEAREST).convert("RGB")

def blink(t, period=3.1, off=0.0): return ((t+off) % period) < 0.12
