"""Synthèse sonore minimale (numpy) pour les musiques de l'atlas : instruments imités, ambiances, réverbération.
Tout est généré par calcul : aucun échantillon extérieur, donc aucun droit d'auteur."""
import numpy as np, scipy.signal as ss, scipy.io.wavfile as wf, subprocess
SR = 44100
rng = np.random.default_rng(11)
f = lambda n: 440 * 2 ** ((n - 69) / 12)

def env(n, a, r):
    e = np.ones(n); A = max(1, int(a * SR)); R = max(1, int(r * SR))
    e[:A] = np.linspace(0, 1, A) ** 2; e[-R:] *= np.linspace(1, 0, R) ** 2; return e

def lp(x, fc, o=2): b, a = ss.butter(o, min(fc, SR / 2.2) / (SR / 2)); return ss.lfilter(b, a, x)
def hp(x, fc, o=2): b, a = ss.butter(o, fc / (SR / 2), 'high'); return ss.lfilter(b, a, x)
def bp(x, lo, hi, o=2): b, a = ss.butter(o, [lo / (SR / 2), hi / (SR / 2)], 'band'); return ss.lfilter(b, a, x)

def pluck(freq, dur, bright=.5, decay=.996, buzz=0.0):
    """Corde pincée (Karplus-Strong) : oud, guzheng, lyre, kora, vina. buzz = grésillement façon jawari indien."""
    n = int(dur * SR); N = max(2, int(SR / freq)); buf = rng.uniform(-1, 1, N)
    buf = lp(buf, 800 + 6000 * bright, 1); out = np.zeros(n); i = 0
    for k in range(n):
        v = buf[i]; j = (i + 1) % N; buf[i] = decay * .5 * (v + buf[j]); out[k] = v; i = j
    if buzz: out = np.tanh(out * (1 + 6 * buzz)) / np.tanh(1 + 6 * buzz) * .8 + out * .2
    return out * env(n, .003, min(.3, dur / 3))

def pluck_fast(freq, dur, bright=.5, t60=2.0, buzz=0.0, inharm=0.0):
    """Corde pincée par synthèse additive (rapide) : partiels à décroissance plus rapide dans l'aigu."""
    n = int(dur * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for h in range(1, 14):
        fh = freq * h * (1 + inharm * h * h)
        if fh > SR / 2.3: break
        amp = (1 / h) * (bright ** (h - 1) if h > 1 else 1)
        out += amp * np.sin(2 * np.pi * fh * t + rng.uniform(0, 6.28)) * np.exp(-t * 6.9 / t60 * (1 + .35 * h))
    if buzz:
        out = out + buzz * .5 * np.sign(out) * np.abs(out) ** .5 * np.exp(-t * 2)
    return out * env(n, .004, min(.25, dur / 3)) / 1.6

def flute(freqs, durs, breath=.25, vib=5.0, vdepth=.006, glide=.08, buzz=0.0, pure=False):
    """Flûte (nay, dizi, bansuri, flûte d'argile) : une phrase legato, souffle, vibrato, glissés entre notes."""
    n = int(sum(durs) * SR); fr = np.zeros(n); p = 0
    for fq, d in zip(freqs, durs):
        m = int(d * SR); fr[p:p + m] = fq; p += m
    g = max(1, int(glide * SR)); fr = np.convolve(fr, np.ones(g) / g, 'same'); fr[fr == 0] = freqs[0]
    t = np.arange(n) / SR; fr = fr * (1 + vdepth * np.sin(2 * np.pi * vib * t) * np.clip(t / .6, 0, 1))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    tone = np.sin(ph) + (0 if pure else .18 * np.sin(2 * ph) + .07 * np.sin(3 * ph))
    if buzz: tone += buzz * np.tanh(4 * np.sin(ph)) * .3   # membrane du dizi / anche de l'aulos
    nz = bp(rng.standard_normal(n), 1200, 6000) * breath
    # enveloppe : souffle à chaque note
    e = np.zeros(n); p = 0
    for d in durs:
        m = int(d * SR); e[p:p + m] = env(m, min(.25, d / 3), min(.35, d / 3)) * (.75 + .25 * rng.random()); p += m
    e = np.convolve(e, np.ones(400) / 400, 'same')
    return (tone * .8 + nz) * e * env(n, .3, .6)

def reed(freqs, durs, **k):  # aulos, hautbois double : flûte nasale plus riche
    return lp(flute(freqs, durs, breath=.08, buzz=.9, vdepth=.004, **k), 3500)

def bowed(freqs, durs):  # vièle à archet (morin khuur, erhu)
    x = flute(freqs, durs, breath=.05, vib=5.5, vdepth=.01, glide=.15, buzz=.5)
    return lp(x, 2600)

def mbira(freq, dur=3.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) * np.exp(-t * 1.6) + .35 * np.sin(2 * np.pi * freq * 5.4 * t) * np.exp(-t * 9) \
        + .2 * np.sin(2 * np.pi * freq * 2.01 * t) * np.exp(-t * 4)
    x += .04 * rng.standard_normal(n) * np.exp(-t * 60)   # le cliquetis de la lame
    return x * env(n, .002, .3) * .6

def drum(freq=80, dur=1.2, skin=.3, bright=.2):
    """Tambour sur cadre, tambour à fente, tambour de bois : sinus descendant + peau bruitée."""
    n = int(dur * SR); t = np.arange(n) / SR
    fr = freq * (1 + .6 * np.exp(-t * 30)); ph = 2 * np.pi * np.cumsum(fr) / SR
    x = np.sin(ph) * np.exp(-t * 4.5) + skin * lp(rng.standard_normal(n), 900 + 4000 * bright) * np.exp(-t * 25)
    return x * env(n, .001, .2) * .7

def bell(freq, dur=5.0):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * freq * t) + .3 * np.sin(2 * np.pi * freq * 2.01 * t) + .12 * np.sin(2 * np.pi * freq * 3.98 * t)) * np.exp(-t * 1.1) * env(n, .003, .4)

def drone(notes, n, g=.25, det=.15, bright=.15):
    t = np.arange(n) / SR; x = np.zeros(n)
    for m in notes:
        # trois voix, une principale et deux plus faibles très peu désaccordées : chorus léger sans battement marqué
        for d, a in ((0, 1.0), (det * .37, .3), (-det * .53, .3)):
            ph = 2 * np.pi * (f(m) + d) * t + rng.uniform(0, 6.28)
            x += a * (np.sin(ph) + bright * np.sin(2 * ph) + bright * .5 * np.sin(3 * ph))
    return x * g / (1.6 * len(notes))

def tanpura(sa, n, cycle=4.0):
    """Bourdon de tanpura : Pa Sa Sa Sa (grave), cordes grésillantes, en boucle."""
    out = np.zeros(n); seq = [sa - 5, sa, sa, sa - 12]; k = 0; tpos = 0.0
    while tpos * SR < n:
        s = pluck_fast(f(seq[k % 4]), cycle * 1.6, bright=.75, t60=5, buzz=.9)
        a = int(tpos * SR); m = min(len(s), n - a); out[a:a + m] += s[:m] * .5
        tpos += cycle / 4; k += 1
    return out

# ---------- ambiances ----------
def wind(n, g=1.0, period=23):
    t = np.arange(n) / SR; x = rng.standard_normal(n)
    lo = bp(x, 150, 700); hi = bp(rng.standard_normal(n), 700, 2200)
    m = .5 + .5 * np.sin(2 * np.pi * t / period) * np.sin(2 * np.pi * t / (period * 2.7) + 1)
    return (lo * .7 + hi * .3 * m) * (.35 + .65 * m) * g * .5

def waves(n, g=1.0, period=9.0):
    t = np.arange(n) / SR; x = lp(rng.standard_normal(n), 1800)
    sw = np.clip(np.sin(2 * np.pi * t / period + rng.uniform(0, 6)), 0, 1) ** 2.5
    sw2 = np.clip(np.sin(2 * np.pi * t / (period * 1.37) + 2), 0, 1) ** 3
    return x * (.08 + .7 * sw + .4 * sw2) * g * .45

def water(n, g=1.0):  # ruisseau : bruit + petites bulles
    x = bp(rng.standard_normal(n), 400, 3000) * .25
    for _ in range(int(n / SR * 12)):
        a = rng.integers(0, n - 4000); m = 2000; t = np.arange(m) / SR; fq = rng.uniform(500, 1400)
        x[a:a + m] += np.sin(2 * np.pi * fq * (1 + 3 * t) * t) * np.exp(-t * 60) * .15
    return x * g

def birds(n, g=1.0, density=.25):
    x = np.zeros(n)
    for _ in range(int(n / SR * density)):
        a = rng.integers(0, max(1, n - SR * 2)); base = rng.uniform(2500, 4500); k = rng.integers(2, 6); p = a
        for _ in range(k):
            m = int(rng.uniform(.06, .18) * SR); t = np.arange(m) / SR
            sweep = base * (1 + rng.uniform(-.3, .3) * t / t[-1])
            ph = 2 * np.pi * np.cumsum(sweep * (1 + .05 * np.sin(2 * np.pi * 40 * t))) / SR
            if p + m < n: x[p:p + m] += np.sin(ph) * np.sin(np.pi * t / t[-1]) * .12
            p += m + int(rng.uniform(.03, .12) * SR)
    return x * g

def crickets(n, g=1.0):
    t = np.arange(n) / SR; c = np.zeros(n)
    for fq, rate, ph in [(4300, 3.1, 0), (4700, 2.6, 1.3), (3900, 3.6, 2.2)]:
        gate = (np.sin(2 * np.pi * 28 * t) > .3) * (np.sin(2 * np.pi * rate * t + ph) > .55)
        c += np.sin(2 * np.pi * fq * t) * lp(gate.astype(float), 300) * .05
    return c * g

def fire(n, g=1.0):
    x = lp(rng.standard_normal(n), 600) * .25
    for _ in range(int(n / SR * 9)):
        a = rng.integers(0, n - 400); x[a:a + 300] += lp(hp(rng.standard_normal(300), 1500), 5000) * np.exp(-np.arange(300) / 40) * rng.uniform(.05, .22)
    return x * g

def reverb(x, secs=3.5, decay=1.8, mix=.4, pre=.02):
    m = int(secs * SR); ir = rng.standard_normal(m) * np.exp(-np.arange(m) / SR * decay)
    ir = lp(ir, 5000); ir[:int(pre * SR)] = 0; ir /= np.sqrt((ir ** 2).sum()) * 1.2
    wet = np.stack([ss.fftconvolve(x, ir)[:len(x)], ss.fftconvolve(x, np.roll(ir, 331))[:len(x)]], 1)
    return (1 - mix) * np.stack([x, x], 1) + mix * wet

def place(buf, x, at, g=1.0, pan=0.0):
    """Ajoute un son mono x dans un tampon stéréo buf, à la seconde at, avec panoramique (-1..1)."""
    a = int(at * SR); m = min(len(x), len(buf) - a)
    if m <= 0: return
    buf[a:a + m, 0] += x[:m] * g * np.sqrt((1 - pan) / 2) * 1.41
    buf[a:a + m, 1] += x[:m] * g * np.sqrt((1 + pan) / 2) * 1.41

def master(st, rms_db=-26, ceil_db=-4, fade=(3, 4)):
    """Niveau calé sur la moyenne (RMS), crêtes adoucies sous un plafond : fond sonore régulier, sans pics."""
    n = len(st); st = st * env(n, *fade)[:, None] if fade else st
    st = st * 10 ** (rms_db / 20) / np.sqrt((st ** 2).mean())
    c = 10 ** (ceil_db / 20); return c * np.tanh(st / c)

def save(st, name, kbps=128):
    wf.write(name + '.wav', SR, (st * 32767).astype(np.int16))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', name + '.wav', '-b:a', f'{kbps}k', name + '.mp3'], check=True)
    subprocess.run(['rm', name + '.wav'])
