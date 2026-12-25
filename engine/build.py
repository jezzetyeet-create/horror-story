"""Turn an episode JSON into a finished vertical video.

    python3 -m engine.build episodes/<slug>.json            # full render -> out/<slug>/
    python3 -m engine.build episodes/<slug>.json --check    # only check frames (contact sheet)
"""
import json, math, os, random, subprocess, sys
import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw
from . import art as A
from .art import W, H, FPS
from .scenes import SCENES, knock_times, title_card

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS = os.environ.get("TTS_MODELS", os.path.join(ROOT, "models"))
SR = 24000
FIXED = {"jumpscare": 0.9}

# ---------------- voice ----------------
def synth(ep, outdir):
    from kokoro_onnx import Kokoro
    k = Kokoro(os.path.join(MODELS, "kokoro-v1.0.onnx"), os.path.join(MODELS, "voices-v1.0.bin"))
    durs = []
    for i, sc in enumerate(ep["scenes"]):
        text = sc.get("text", "").strip()
        if not text: durs.append(0.0); continue
        s, sr = k.create(text, voice=sc.get("voice", ep.get("voice", "am_onyx")), speed=sc.get("speed", ep.get("speed", 0.8)), lang="en-us")
        idx = np.where(np.abs(s) > 0.01)[0]
        s = s[max(0, idx[0]-800): idx[-1]+2400]
        pit = sc.get("pitch", ep.get("pitch", 1.0))
        if pit != 1.0:
            from scipy.signal import resample
            s = resample(s, int(len(s)/pit)).astype(np.float32)
        sf.write(os.path.join(outdir, f"line{i}.wav"), s, sr)
        durs.append(len(s)/sr)
    return durs

def timeline(ep, durs):
    t, out = 0.0, []
    for i, (sc, d) in enumerate(zip(ep["scenes"], durs)):
        kind = sc["kind"]
        lead = sc.get("lead", 0.15 if i == 0 else 0.0)  # voice starts at once; title overlays the first line
        gap = sc.get("gap", 0.12 if kind in ("pop", "pop_end") else 0.7)
        if kind == "door": gap = max(gap, 0.4 + 0.6*sc.get("opts", {}).get("knocks", 0))
        dur = FIXED.get(kind, lead + d + gap) if not d else lead + d + gap
        if kind in ("end", "pop_end"): dur = max(dur, 2.2)
        out.append(dict(i=i, kind=kind, text=sc.get("text", ""), opts=sc.get("opts", {}), fx=sc.get("fx", []),
                        sfx=sc.get("sfx", []), echo=sc.get("echo", False), start=t, lead=lead, speech=d, dur=dur,
                        hero=ep.get("hero", {"age": "kid"}), title=ep["title"], music=ep.get("music")))
        t += dur
    return out

# ---------------- captions ----------------
def chunks(text, maxw=3):
    out, cur = [], []
    for w in text.split():
        cur.append(w)
        if len(cur) >= maxw or w.endswith((".", ",", "?", "!", "...")): out.append(" ".join(cur)); cur = []
    if cur: out.append(" ".join(cur))
    return out

def caption_at(sc, t):
    ts = t - sc["lead"]
    if not sc["text"] or ts < 0 or ts > sc["speech"] + 0.3 or sc["kind"] in ("end", "phone"): return None
    cs = chunks(sc["text"]); tot = sum(len(c)+4 for c in cs); acc = 0
    for c in cs:
        span = (len(c)+4)/tot*sc["speech"]
        if ts < acc + span: return c
        acc += span
    return cs[-1]

def draw_caption(img, text, red=False):
    d = ImageDraw.Draw(img); size = 76; f = A.font(A.FONT_CAP, size)
    while f.getlength(text) > W-140 and size > 44: size -= 4; f = A.font(A.FONT_CAP, size)
    d.text((W//2, 1440), text, font=f, anchor="mm", fill=(255, 70, 70) if red else (255, 255, 255), stroke_width=8, stroke_fill=(0, 0, 0))

# ---------------- frame ----------------
def frame(sc, t, n, total_t):
    img, (z, (cx, cy)) = SCENES[sc["kind"]](t, sc)
    fx = sc["fx"]
    if "heartbeat" in fx:
        ph = (t % 0.9)/0.9; z *= 1 + 0.012*math.exp(-ph*10)
    if "shake" in fx:
        cx += 6*math.sin(t*41); cy += 5*math.sin(t*37)
    if z != 1.0:
        cw, ch = W/z, H/z
        x0 = min(max(cx - cw/2, 0), W-cw); y0 = min(max(cy - ch/2, 0), H-ch)
        img = img.resize((W, H), Image.BILINEAR, box=(x0, y0, x0+cw, y0+ch))
    if "flicker" in fx and (int(t*11) % 7 == 0 or int(t*5) % 13 == 0):
        img.alpha_composite(Image.new("RGBA", (W, H), (0, 0, 0, 150)))
    if "red" in fx:
        img.alpha_composite(Image.new("RGBA", (W, H), (120, 0, 10, 60)))
    if "dark" in fx:
        img.alpha_composite(Image.new("RGBA", (W, H), (0, 0, 0, 90)))
    if "static" in fx:
        g = np.random.default_rng(n).integers(0, 255, (H//6, W//6), dtype=np.uint8)
        st = Image.fromarray(g, "L").resize((W, H), Image.NEAREST).convert("RGBA"); st.putalpha(50)
        img.alpha_composite(st)
    POP = sc["kind"] in ("pop", "pop_end")
    if POP:
        from .pop import pop_caption
        img.alpha_composite(A.vignette(60))
        pop_caption(img, sc, t)
        rgb = img.convert("RGB")
        if t < 0.1 and sc["i"] > 0: rgb = Image.blend(Image.new("RGB", (W, H), (255, 255, 255)), rgb, t/0.1)
        return rgb
    if sc["i"] == 0 and t < sc["lead"] + 1.2:
        title_card(img, sc["title"], int(255*min(1, (sc["lead"] + 1.2 - t)/0.4)), 560)
    img.alpha_composite(A.vignette())
    cap = caption_at(sc, t)
    if cap: draw_caption(img, cap, red=("red_caption" in fx))
    rgb = Image.blend(img.convert("RGB"), A.grain(n % 4), 0.06)
    if t < 0.2 and sc["i"] > 0 and sc["kind"] != "jumpscare":
        rgb = Image.blend(Image.new("RGB", (W, H)), rgb, t/0.2)
    return rgb

def render_scene(sc, outdir):
    n = int(round(sc["dur"]*FPS)); out = os.path.join(outdir, f"scene{sc['i']:02d}.mp4"); tmp = out[:-4] + ".tmp.mp4"
    if os.path.exists(out) and os.environ.get("RESUME"): return out
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", tmp],
                         stdin=subprocess.PIPE)
    for k in range(n): p.stdin.write(frame(sc, k/FPS, k, 0).tobytes())
    p.stdin.close()
    if p.wait() != 0: raise RuntimeError(f"ffmpeg failed on scene {sc['i']}")
    os.replace(tmp, out); return out

# ---------------- audio ----------------

def groove(total, N, lp, rng):
    """Modern pop-electronic backing (110 bpm, Am-F-C-G): four-on-floor kick, clap, hats, sub bass,
    offbeat chord stabs and a plucky arpeggio lead with echo. Returned dry; the caller ducks it under the voice."""
    from scipy.signal import sawtooth
    bpm = 110; beat = 60/bpm; out = np.zeros(N)
    def put(sig, at, g=1.0):
        i = int(at*SR)
        if 0 <= i < N: j = min(N, i+len(sig)); out[i:j] += g*sig[:j-i]
    tk = np.arange(int(0.35*SR))/SR
    kick = np.sin(2*np.pi*(45*tk + 75*(1-np.exp(-tk*28))/28))*np.exp(-tk*11)*np.minimum(1, tk/0.002)
    clap = sum(lp(rng.normal(0, 1, len(tk)), 5500)*np.exp(-np.maximum(0, tk-d)*38)*(tk >= d) for d in (0, 0.012, 0.024))*0.12
    hat = lp(rng.normal(0, 1, len(tk)), 11000)*np.exp(-tk*70)*0.07
    ohat = lp(rng.normal(0, 1, len(tk)), 11000)*np.exp(-tk*14)*0.05
    # chords: Am F C G  (root Hz low, triad Hz)
    prog = [(55.0, (220.0, 261.6, 329.6)), (43.65, (174.6, 220.0, 261.6)), (65.4, (196.0, 261.6, 329.6)), (49.0, (196.0, 246.9, 293.7))]
    arp = [0, 1, 2, 1, 2, 1, 0, 2]
    for bar, at0 in enumerate(np.arange(0, total + beat*4, beat*4)):
        root, ch = prog[bar % 4]
        for b in range(4):
            put(kick, at0 + b*beat, 0.55)
            if b in (1, 3): put(clap, at0 + b*beat, 1.0)
            put(hat, at0 + b*beat + beat/2, 1.0)
            put(hat, at0 + b*beat + beat*0.75, 0.5)
        put(ohat, at0 + beat*3.5, 1.0)
        # sub bass, syncopated
        for q, g in ((0, 1.0), (1.5, 0.8), (2.5, 0.9), (3.25, 0.7)):
            n = np.arange(int(0.34*SR))/SR
            put((np.sin(2*np.pi*root*n) + 0.25*np.sin(4*np.pi*root*n))*np.exp(-n*5.5)*np.minimum(1, n/0.004), at0 + q*beat, 0.2*g)
        # offbeat chord stabs (soft detuned saws)
        for q in (0.5, 1.5, 2.5, 3.5):
            n = np.arange(int(0.28*SR))/SR
            st = sum(sawtooth(2*np.pi*f*(1+dt)*n) for f in ch for dt in (-0.004, 0.004))
            st = lp(st, 2200)*np.exp(-n*10)*np.minimum(1, n/0.004)*0.022
            put(st, at0 + q*beat, 1.0)
        # arpeggio lead: 8ths, up an octave on beats 3-4
        for q in range(8):
            f0 = ch[arp[q]]*(2 if q >= 4 else 1)
            n = np.arange(int(0.45*SR))/SR
            pl = (np.sin(2*np.pi*f0*n) + 0.35*np.sin(4*np.pi*f0*n) + 0.12*np.sin(6*np.pi*f0*n))*np.exp(-n*8)*np.minimum(1, n/0.003)*0.05
            put(pl, at0 + q*beat/2, 1.0)
            put(pl, at0 + q*beat/2 + beat*0.75, 0.3)  # dotted-8th echo
    return out

def mix_audio(TL, outdir):
    from scipy.signal import butter, lfilter
    lp = lambda x, f: lfilter(*butter(2, f/(SR/2)), x)
    total = TL[-1]["start"] + TL[-1]["dur"]; N = int(total*SR) + SR; t = np.arange(N)/SR
    rng = np.random.default_rng(0)
    mix = (0.05*np.sin(2*np.pi*55*t) + 0.035*np.sin(2*np.pi*82.4*t + 0.5*np.sin(2*np.pi*0.1*t)) + 0.02*np.sin(2*np.pi*116.5*t))
    mix *= 0.7 + 0.3*np.sin(2*np.pi*0.07*t)
    mix += lp(rng.normal(0, 1, N), 500)*(0.25 + 0.2*np.sin(2*np.pi*0.13*t))*0.12
    if TL[0].get("music") == "soft":  # light plucked loop for how/why videos, no horror drone
        mix = np.zeros(N); tt = np.arange(int(0.6*SR))/SR
        for k, at in enumerate(np.arange(0, total, 0.36)):
            f0 = (262, 330, 392, 523, 440, 392, 330, 294)[k % 8]
            note = 0.07*(np.sin(2*np.pi*f0*tt) + 0.3*np.sin(4*np.pi*f0*tt))*np.exp(-tt*9)*np.minimum(1, tt/0.005)
            i = int(at*SR); j = min(N, i+len(note)); mix[i:j] += note[:j-i]

    if TL[0].get("music") == "upbeat":  # bouncy bass + pluck arpeggio + hat at 124 bpm
        mix = np.zeros(N); beat = 60/124; tt = np.arange(int(0.5*SR))/SR
        prog = [(98, (392, 494, 587)), (110, (440, 523, 659)), (87.3, (349, 440, 523)), (98, (392, 494, 587))]
        for bar, at0 in enumerate(np.arange(0, total, beat*4)):
            root, ch = prog[bar % 4]
            for q in range(8):
                at = at0 + q*beat/2; i = int(at*SR)
                if i >= N: break
                if q % 2 == 0:
                    b = 0.16*np.sin(2*np.pi*root*tt)*np.exp(-tt*6)
                    j = min(N, i+len(b)); mix[i:j] += b[:j-i]
                f0 = ch[q % 3]; pl = 0.045*(np.sin(2*np.pi*f0*tt) + 0.4*np.sin(4*np.pi*f0*tt))*np.exp(-tt*11)*np.minimum(1, tt/0.004)
                j = min(N, i+len(pl)); mix[i:j] += pl[:j-i]
                if q % 2 == 1:
                    h = lp(rng.normal(0, 1, len(tt)), 9000)*np.exp(-tt*60)*0.05; j = min(N, i+len(h)); mix[i:j] += h[:j-i]
    mus = None; vox = np.zeros(N)
    if TL[0].get("music") == "groove": mix = np.zeros(N); mus = groove(total, N, lp, rng)
    def add(sig, at, g=1.0):
        i = int(at*SR); j = min(N, i+len(sig))
        if i < N: mix[i:j] += g*sig[:j-i]
    def env(n, a, dcy): tt = np.arange(n)/SR; return np.minimum(1, tt/a)*np.exp(-tt*dcy), tt
    def knock():
        n = int(0.35*SR); e, tt = env(n, 0.001, 22)
        return 0.9*(np.sin(2*np.pi*95*tt)*e + 0.6*np.sin(2*np.pi*180*tt)*np.exp(-tt*35)) + 0.5*lp(rng.normal(0, 1, n), 2500)*np.exp(-tt*90)
    def sting(d=3.5):
        n = int(d*SR); e, tt = env(n, 0.08, 0.9)
        return 0.06*sum(np.sin(2*np.pi*f*tt + 3*np.sin(2*np.pi*6*tt)*0.002*f) for f in (622, 659, 698, 932))*e
    def hit():  # jumpscare: loud dissonant slam
        n = int(1.2*SR); e, tt = env(n, 0.003, 3.0)
        s = sum(np.sin(2*np.pi*f*tt) for f in (73, 110, 466, 494, 988, 1046))*0.12 + lp(rng.normal(0, 1, n), 4000)*0.5
        return s*e
    def heartbeat(d):
        n = int(d*SR); out = np.zeros(n); tt = np.arange(int(0.25*SR))/SR
        beat = np.sin(2*np.pi*50*tt)*np.exp(-tt*25)
        for k in np.arange(0, d, 0.9):
            for off in (0, 0.22):
                i = int((k+off)*SR); j = min(n, i+len(beat))
                if j > i: out[i:j] += beat[:j-i]*(1 if off == 0 else 0.7)
        return out*0.5
    def creak():
        n = int(1.4*SR); tt = np.arange(n)/SR
        f = 180 + 60*np.sin(2*np.pi*0.7*tt)
        return 0.08*np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*lp(np.abs(rng.normal(0, 1, n)), 900)*np.sin(np.pi*tt/1.4)
    def whisper(d=2.0):
        n = int(d*SR); tt = np.arange(n)/SR
        from scipy.signal import butter as b2
        hp = lfilter(*b2(2, [2000/(SR/2), 7000/(SR/2)], "band"), rng.normal(0, 1, n))
        return 0.25*hp*(0.5+0.5*np.sin(2*np.pi*3.1*tt))**2*np.sin(np.pi*tt/d)
    def buzz():
        n = int(0.9*SR); tt = np.arange(n)/SR
        return 0.15*np.sin(2*np.pi*170*tt)*((tt % 0.45) < 0.3)
    def footsteps(d=2.0):
        out = np.zeros(int(d*SR))
        for k in np.arange(0, d-0.3, 0.55):
            s = knock()*0.35; i = int(k*SR); j = min(len(out), i+len(s)); out[i:j] += s[:j-i]
        return out
    def thunder():
        n = int(3*SR); e, tt = env(n, 0.02, 1.2); return lp(rng.normal(0, 1, n), 150)*e*1.2
    def popsnd():
        n = int(0.16*SR); tt = np.arange(n)/SR; f = 380 + 900*tt/0.16
        return 0.35*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*28)
    def whoosh():
        n = int(0.3*SR); tt = np.arange(n)/SR
        return 0.28*lp(rng.normal(0, 1, n), 3000)*np.sin(np.pi*tt/0.3)**2
    def static(d):
        return rng.normal(0, 1, int(d*SR))*0.05
    # ---- cartoon / explainer sfx (Dec 25) ----
    def hic():
        n = int(0.16*SR); tt = np.arange(n)/SR; f = 640*np.exp(-tt*5) + 180
        return 0.5*(np.sin(2*np.pi*np.cumsum(f)/SR) + 0.3*np.sin(4*np.pi*np.cumsum(f)/SR))*np.exp(-tt*22)*np.minimum(1, tt/0.003) + 0.12*lp(rng.normal(0, 1, n), 2500)*np.exp(-tt*60)
    def tick():
        n = int(0.09*SR); tt = np.arange(n)/SR
        return 0.5*np.sin(2*np.pi*1900*tt)*np.exp(-tt*140) + 0.25*lp(rng.normal(0, 1, n), 4000)*np.exp(-tt*200)
    def pageflip():
        n = int(0.28*SR); tt = np.arange(n)/SR
        from scipy.signal import butter as b2
        hp = lfilter(*b2(2, [1800/(SR/2), 9000/(SR/2)], "band"), rng.normal(0, 1, n))
        return 0.35*hp*np.sin(np.pi*tt/0.28)**1.5*(1 + 0.6*np.sin(2*np.pi*18*tt))
    def ding():
        n = int(1.3*SR); tt = np.arange(n)/SR
        return 0.22*(np.sin(2*np.pi*1318*tt) + 0.4*np.sin(2*np.pi*1975*tt) + 0.2*np.sin(2*np.pi*2637*tt))*np.exp(-tt*4.5)*np.minimum(1, tt/0.002)
    def sparkle():
        out = np.zeros(int(1.0*SR)); tt = np.arange(int(0.35*SR))/SR
        for k, f in enumerate((1568, 1976, 2349, 3136, 3951)):
            nt = 0.16*np.sin(2*np.pi*f*tt)*np.exp(-tt*9)*np.minimum(1, tt/0.002); i = int(k*0.07*SR); out[i:i+len(nt)] += nt[:len(out)-i]
        return out
    def thud():
        n = int(0.4*SR); tt = np.arange(n)/SR
        return 0.9*np.sin(2*np.pi*(55 + 40*np.exp(-tt*25))*tt)*np.exp(-tt*12) + 0.35*lp(rng.normal(0, 1, n), 500)*np.exp(-tt*40)
    def slip():
        n = int(0.5*SR); tt = np.arange(n)/SR; f = 1500*np.exp(-tt*3.2) + 250 + 40*np.sin(2*np.pi*14*tt)
        return 0.22*np.sin(2*np.pi*np.cumsum(f)/SR)*np.minimum(1, tt/0.01)*np.exp(-tt*2.2)
    def scratch():
        n = int(0.5*SR); tt = np.arange(n)/SR; f = 1100*np.exp(-tt*4.5) + 90
        saw = 2*((np.cumsum(f)/SR) % 1) - 1
        return 0.3*lp(saw + 0.6*rng.normal(0, 1, n), 5000)*np.exp(-tt*3.5)*np.minimum(1, tt/0.005)
    def boing():
        n = int(0.5*SR); tt = np.arange(n)/SR; f = 300 + 500*np.exp(-tt*9)*(1 + 0.4*np.sin(2*np.pi*22*tt))
        return 0.3*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*6)*np.minimum(1, tt/0.004)
    def swell():
        n = int(1.6*SR); tt = np.arange(n)/SR
        return 0.08*(np.sin(2*np.pi*523*tt) + np.sin(2*np.pi*659*tt) + np.sin(2*np.pi*784*tt))*np.sin(np.pi*tt/1.6)**2

    for sc in TL:
        base = sc["start"]; sp = sc["lead"] + sc["speech"]
        if sc["speech"]:
            v, _ = sf.read(os.path.join(outdir, f"line{sc['i']}.wav"))
            if sc["echo"]:
                o = np.concatenate([v, np.zeros(int(0.7*SR))])
                for k in (1, 2, 3): i = int(0.22*k*SR); o[i:i+len(v)] += v*(0.35**k)
                v = o
            add(v, base + sc["lead"]); i0 = int((base + sc["lead"])*SR); vox[i0:i0+len(v)] += np.abs(v)[:max(0, N-i0)]
        for kt in knock_times(sc) if sc["kind"] in ("door", "ice") else []: add(knock(), base + kt, 0.9)
        if sc["kind"] == "jumpscare": add(hit(), base + 0.05, 1.0)
        if sc["kind"] in ("pop", "pop_end"):
            if sc["i"] > 0: add(whoosh(), base - 0.05, 0.8)
            o = sc["opts"]
            for it in o.get("items", []): add(popsnd(), base + it.get("at", 0.0), 0.7)
            if o.get("big"): add(popsnd(), base + o["big"].get("at", 0.0), 0.9)
        for s in sc["sfx"]:
            name, _, when = s.partition("@")
            at = base + (sc["lead"] + float(when)*sc["speech"] if when else sc["lead"])
            {"sting": lambda: add(sting(), at), "heartbeat": lambda: add(heartbeat(sc["dur"]), base),
             "creak": lambda: add(creak(), at), "whisper": lambda: add(whisper(), at, 1.0), "buzz": lambda: add(buzz(), at),
             "footsteps": lambda: add(footsteps(), at), "thunder": lambda: add(thunder(), at, 0.8),
             "static": lambda: add(static(sc["dur"]), base), "hit": lambda: add(hit(), at),
             "hic": lambda: add(hic(), at, 0.9), "tick": lambda: add(tick(), at, 0.8), "pageflip": lambda: add(pageflip(), at),
             "ding": lambda: add(ding(), at), "sparkle": lambda: add(sparkle(), at), "thud": lambda: add(thud(), at, 0.9),
             "slip": lambda: add(slip(), at), "scratch": lambda: add(scratch(), at), "boing": lambda: add(boing(), at),
             "swell": lambda: add(swell(), at)}[name]()
    if mus is not None:  # sidechain: music dips under speech, pumps back in the gaps
        from scipy.ndimage import uniform_filter1d
        env = np.clip(uniform_filter1d(vox, int(0.12*SR))*9, 0, 1)
        mix = mix + 0.55*mus*(1.25 - 0.8*env)
    mix = mix[:int(total*SR)]
    f = int(1.0*SR); mix[-f:] *= np.linspace(1, 0, f)
    mix = mix/np.max(np.abs(mix))*0.92
    path = os.path.join(outdir, "mix.wav"); sf.write(path, mix.astype(np.float32), SR)
    return path, total

# ---------------- main ----------------
def main(path, check=False):
    ep = json.load(open(path))
    slug = ep.get("slug") or os.path.splitext(os.path.basename(path))[0]
    outdir = os.path.join(ROOT, "out", slug); os.makedirs(outdir, exist_ok=True)
    durs = synth(ep, outdir)
    TL = timeline(ep, durs)
    total = TL[-1]["start"] + TL[-1]["dur"]
    print(f"length {total:.1f}s across {len(TL)} scenes")
    if total > 60: print("WARNING: over 60 seconds - shorten the story")
    # check frames: two moments per scene
    thumbs = []
    for sc in TL:
        for f in (0.35, 0.85):
            thumbs.append(frame(sc, min(sc["dur"]-0.05, sc["lead"] + f*max(sc["speech"], sc["dur"]-sc["lead"])), 0, total).resize((216, 384)))
    cols = 8; rows = math.ceil(len(thumbs)/cols)
    sheet = Image.new("RGB", (216*cols, 384*rows))
    for k, im in enumerate(thumbs): sheet.paste(im, ((k % cols)*216, (k//cols)*384))
    sheet.save(os.path.join(outdir, "check.jpg"), quality=85)
    if check: print("check sheet:", os.path.join(outdir, "check.jpg")); return
    files = [render_scene(sc, outdir) for sc in TL]
    with open(os.path.join(outdir, "list.txt"), "w") as fh:
        for f in files: fh.write(f"file '{os.path.basename(f)}'\n")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "list.txt", "-c", "copy", "video_only.mp4"], cwd=outdir, check=True)
    mix, _ = mix_audio(TL, outdir)
    final = os.path.join(outdir, "video.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_only.mp4", "-i", "mix.wav", "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", final],
                   cwd=outdir, check=True)
    # thumbnail: first scene with title
    frame(TL[0], TL[0]["lead"]*0.5, 0, total).save(os.path.join(outdir, "thumbnail.jpg"), quality=90)
    json.dump(ep.get("post", {}), open(os.path.join(outdir, "post.json"), "w"), indent=2)
    for f in files + [os.path.join(outdir, "video_only.mp4")]: os.remove(f)
    print("done:", final)

if __name__ == "__main__":
    main(sys.argv[1], "--check" in sys.argv)
