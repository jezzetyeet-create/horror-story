"""Generic Quobble soundtrack. usage: python3 music.py story.json
Needs timing.json (narrate.py) and durs.json (render.py). Optional in story.json:
  "beats": {"tension": <phrase index where danger starts>, "ending": <phrase index of the emotional ending>}
Default: tension at 45% of phrases, ending at 80%. Writes music.wav.
Sections: driving emotional arpeggio -> drone + heartbeat speeding up -> hit on every character ("C") word
-> big emotional swell to the end; a whoosh on every cut."""
import numpy as np, wave, json, sys
SR = 44100
st = json.load(open(sys.argv[1])); J = json.load(open('timing.json')); D = json.load(open('durs.json'))
PH = [p['t0'] for p in J['phrases']]; END = sum(D)
nb = len(PH); bt = st.get('beats', {})
TEN = PH[min(nb-1, bt.get('tension', int(nb*0.45)))]; ENDG = PH[min(nb-1, bt.get('ending', int(nb*0.8)))]
CW = [c['t0'] for c in J['caps'] if c.get('leo')]
cuts = np.cumsum(D)[:-1]
N = int(END*SR)+SR; out = np.zeros((N,2)); rng = np.random.default_rng(11)
def add(sig, t0, amp=1.0, pan=0.0):
    i0 = int(t0*SR); n = min(len(sig), N-i0)
    if n <= 0 or i0 < 0: return
    out[i0:i0+n,0] += sig[:n]*amp*(1-pan*0.6); out[i0:i0+n,1] += sig[:n]*amp*(1+pan*0.6)
T = lambda d: np.arange(int(max(0.01,d)*SR))/SR
hz = lambda m: 440*2**((m-69)/12)
def piano(f,d): t=T(d); return (np.sin(2*np.pi*f*t)+0.4*np.sin(4*np.pi*f*t)+0.15*np.sin(6*np.pi*f*t))*np.exp(-t*3.5)*np.minimum(1,t/0.004)
def pad(f,d): t=T(d); return sum(np.sin(2*np.pi*f*(1+e)*t) for e in (-0.003,0,0.003))/3*np.minimum(1,t/0.3)*np.clip(np.minimum(1,(d-t)/0.4),0,1)
def kick(): t=T(0.3); return np.sin(2*np.pi*(110*np.exp(-t*30)+45)*t)*np.exp(-t*9)
def hat(): t=T(0.04); return rng.standard_normal(len(t))*np.exp(-t*120)
def hit(): t=T(1.2); return np.sin(2*np.pi*(80*np.exp(-t*3)+35)*t)*np.exp(-t*3) + rng.standard_normal(len(t))*np.exp(-t*14)*0.4
tri = lambda r,mi: [r, r+(3 if mi else 4), r+7]
chords = [(57,True),(53,False),(60,False),(55,False)]
beat = 60/100; t = 0.0; b = 0
while t < TEN:
    r, mi = chords[(b//4)%4]; c = tri(r,mi)
    if b%4==0: add(pad(hz(r-12), beat*4), t, 0.10); add(pad(hz(r-24), beat*4), t, 0.14)
    add(kick(), t, 0.45 if b%2==0 else 0.3); add(hat(), t+beat/2, 0.08)
    for k,iv in enumerate([c[0]+12, c[1]+12, c[2]+12, c[1]+24]): add(piano(hz(iv), 0.6), t+k*beat/4, 0.08, pan=(0.4 if k%2 else -0.4))
    t += beat; b += 1
i0,i1 = int(TEN*SR), int(ENDG*SR); x = np.arange(max(1,i1-i0))/SR
dr = (np.sin(2*np.pi*hz(33)*x)+0.6*np.sin(2*np.pi*hz(34)*x))*0.2*np.minimum(1,x/0.4)
out[i0:i0+len(x),0] += dr; out[i0:i0+len(x),1] += dr
t = TEN+0.1; g = 0.6
while t < ENDG-0.1:
    for off,a in ((0,0.6),(0.14,0.4)):
        xx=T(0.16); add(np.sin(2*np.pi*(55-25*xx/0.16)*xx)*np.exp(-xx*22), t+off, a)
    t += g; g = max(0.32, g*0.93)
for k,c in enumerate(CW):
    if c < ENDG: add(hit(), c, 0.5); add(piano(hz(81-(k%6)), 0.5), c, 0.12)
    else: add(piano(hz(84), 0.9), c, 0.08)
prog = [(60,False),(55,False),(57,True),(53,False)]; t = ENDG-0.05; k = 0
while t < END-0.4:
    r,mi = prog[k%4]; d = min(1.6, END-t)
    for m in tri(r,mi): add(pad(hz(m), d+0.3), t, 0.09); add(pad(hz(m+12), d+0.3), t, 0.05)
    add(pad(hz(r-24), d), t, 0.15)
    for j,m in enumerate([tri(r,mi)[2]+12, tri(r,mi)[1]+24, tri(r,mi)[0]+24]):
        if t+j*0.5 < END-0.4: add(piano(hz(m), 1.2), t+j*0.5, 0.1)
    t += 1.6; k += 1
for c in cuts:
    if CW and min(abs(c-l) for l in CW) < 0.05: continue
    xw = T(0.2); w = np.convolve(rng.standard_normal(len(xw))*np.sin(np.pi*xw/xw[-1])**2, np.ones(10)/10, 'same')
    add(w, c-0.1, 0.3, pan=rng.uniform(-0.7,0.7))
out = out[:int(END*SR)]; fade = int(0.8*SR); out[-fade:] *= np.linspace(1,0,fade)[:,None]
out /= np.max(np.abs(out))/0.85
with wave.open('music.wav','wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes())
print('music ok', round(END,2))
