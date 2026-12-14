"""Quobble narration (Voice 2 - extra high guy).
usage: python3 narrate.py story.json   (run from a folder holding kokoro.onnx and voices.bin)
story.json: {"phrases": [{"v": "N", "p": "In this world, ..."}, {"v": "C", "p": "Wake up! Fire!"}, ...]}
  v = "N" narrator (am_michael); v = "C" a character's spoken line (am_puck, word by word, green captions).
Writes voice.wav (44.1 kHz) and timing.json {caps:[{w,t0,t1,leo?}], phrases:[{p,t0,t1}], end}.
All timings are already divided by the pitch factor, so they match voice.wav.
"""
import re, sys, json, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("kokoro.onnx", "voices.bin"); SR = 24000; F = 1.42
VO = {"N": "am_michael", "C": "am_puck"}
P = json.load(open(sys.argv[1]))["phrases"]
def trim(a):
    nz = np.where(np.abs(a) > 0.008)[0]; return a[max(0, nz[0]-80): nz[-1]+160]
t = 0.08*F; base = np.zeros(SR*400, np.float32); caps = []; ph = []
for item in P:
    v, p = item["v"], item["p"]
    if v == "C":
        t0 = t
        for w in p.split():
            a,_ = k.create(w, voice=VO["C"], speed=1.0, lang="en-us"); a = trim(a)
            s0 = int(t*SR); base[s0:s0+len(a)] += a*1.1
            caps.append({"w": w, "t0": t, "t1": t+len(a)/SR, "leo": True}); t += len(a)/SR + 0.16
        ph.append({"p": p, "t0": t0, "t1": t-0.16, "leo": True}); t += 0.12; continue
    a,_ = k.create(p, voice=VO["N"], speed=1.0, lang="en-us"); a = trim(a)
    s0 = int(t*SR); base[s0:s0+len(a)] += a; d = len(a)/SR
    ws = p.split(); wt = [0.5 + len(re.sub(r"[^A-Za-z']", "", x))*0.12 for x in ws]; sw = sum(wt); c = t
    for x, w in zip(ws, wt):
        dd = d*w/sw; caps.append({"w": x, "t0": c, "t1": c+dd}); c += dd
    ph.append({"p": p, "t0": t, "t1": t+d})
    t += d + (0.10 if p.endswith("?") or p.endswith("...") else 0.16)
end = t
base = base[:int((end+0.5)*SR)]; base /= np.max(np.abs(base))/0.95
sf.write("voice_base.wav", base, SR)
subprocess.run(["ffmpeg","-loglevel","error","-y","-i","voice_base.wav","-af",
  f"asetrate={SR}*{F},aresample=44100,highpass=f=90,acompressor=threshold=0.1:ratio=3","voice.wav"], check=True)
for c in caps: c["t0"] = round(c["t0"]/F, 3); c["t1"] = round(c["t1"]/F, 3)
for p in ph: p["t0"] = round(p["t0"]/F, 3); p["t1"] = round(p["t1"]/F, 3)
json.dump({"caps": caps, "phrases": ph, "end": end/F}, open("timing.json","w"))
for i,p in enumerate(ph): print(i, p["t0"], p["t1"], p["p"])
print("END", round(end/F,2), "words", len(caps), "wps", round(len(caps)/(end/F),2))
