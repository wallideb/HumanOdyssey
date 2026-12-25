#!/usr/bin/env python3
"""Voix de l'atlas : enregistre voix/scripts/<lot>.json avec Pocket TTS (Kyutai, voix « estelle » ; synthèse hors ligne, sur processeur)
→ voix/audio/<id>.mp3 et voix/audio/index.json.
  pip install pocket-tts "tokenizers<1" num2words transformers phonemizer espeakng-loader scipy     (ffmpeg nécessaire)
  python3 voix/enregistrer.py films [--filtre film-europe] [--majeurs] [--part 0/4]   (films, transitions, evenements, visites, guides) seuls les textes changés sont refaits ; --part : partage entre processus
Chaque scène est dite d'un seul tenant (phrase par phrase, la voix est saccadée), puis réécoutée : un modèle transcrit les phonèmes, comparés à
ceux du texte (espeak-ng). Une scène où une phrase ou un passage manque, ou un nom propre passe mal, est redite (trois fois au plus,
deux hors des films, dix si un passage manque encore) ; le nom fautif est alors dit sans sa graphie, et la meilleure version est gardée. L'instant de chaque phrase vient de cette comparaison.
index.json : id → {d: durée (s), h: empreinte, r: ressemblance de la phrase la moins bien reconnue, n: noms mal passés, s: [[instant, sous-titre], …]}."""
import argparse, fcntl, hashlib, io, json, os, re, subprocess, sys, wave
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
from voix import parle
from prononciation import LETTRES, NOMS, cardinal
VOIX, MODELE, ECOUTE = 'estelle', 'french_24l', 'facebook/wav2vec2-lv-60-espeak-cv-ft'
RE = re.compile('|'.join(r'(?<![\w-])' + re.escape(k) + r"(?![\w-])" for k in sorted(NOMS, key=len, reverse=True)) or r'(?!)')

# ---------- texte à dire : nombres en toutes lettres (en chiffres, le modèle les saute), noms mal lus ----------
def nombres(t):
    from num2words import num2words
    m = lambda n: num2words(int(n), lang='fr')
    t = re.sub(r'(\d+),(\d+)', lambda x: m(x[1]) + ' virgule ' + m(x[2]), t)
    return re.sub(r'\d+', lambda x: m(x[0]), t).replace('un empreintes', 'une empreintes')
def dire(t, brut=()): return RE.sub(lambda m: m[0] if m[0] in brut else NOMS[m[0]], nombres(cardinal(parle(t).replace("Tu'i", 'Toui')))).translate(LETTRES)   # brut : noms dits sans leur graphie
def phrases(t):   # même coupure que le moteur des films
    o, a = [], 0
    for m in re.finditer(r'[.!?»]\s+(?=[«A-ZÀ-ÖØ-Þ])', t):
        if not re.search(r'(\b(av|apr|env|cf|St)|\s[A-HJ-UWYZ])\.$', t[a:m.start() + 1]): o.append(t[a:m.start() + 1].strip()); a = m.end()
    return [x for x in o + [t[a:].strip()] if x]

# ---------- oreille : phonèmes attendus et entendus, dans un alphabet réduit (un signe par son) ----------
RED = {'ɑ̃': 'A', 'ɛ̃': 'E', 'œ̃': 'E', 'ɔ̃': 'O', '̃': '', 'ɡ': 'g', 'ɹ': 'ʁ', 'r': 'ʁ', 'ɚ': 'ʁ', 'ɑ': 'a', 'ɐ': 'a', 'ɒ': 'ɔ', 'ɪ': 'i', 'ʊ': 'u', 'ɛ': 'e', 'ɔ': 'o', 'œ': 'ø', 'ə': 'ø'}
def reduit(s):
    s = re.sub(r'[ˈˌː\s\-‿͡.,;:!?ʲ]', '', s)
    for a, b in RED.items(): s = s.replace(a, b)
    return s
class Oreille:
    def __init__(self):
        import espeakng_loader
        from phonemizer.backend.espeak.wrapper import EspeakWrapper
        EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
        from phonemizer.backend import EspeakBackend
        from huggingface_hub import hf_hub_download
        from transformers import Wav2Vec2ForCTC
        self.b = EspeakBackend('fr-fr', language_switch='remove-flags', words_mismatch='ignore')
        self.v = {i: s for s, i in json.load(open(hf_hub_download(ECOUTE, 'vocab.json'))).items()}; self.m = Wav2Vec2ForCTC.from_pretrained(ECOUTE).eval()
    def attendu(self, t): return reduit(self.b.phonemize([t], strip=True)[0])
    def entendu(self, a, hz):   # [(phonème, instant)]
        import torch
        from scipy.signal import resample_poly
        x = torch.from_numpy(resample_poly(a, 16000, hz).copy()).float(); x = (x - x.mean()) / (x.std() + 1e-7)
        with torch.no_grad(): p = self.m(x[None]).logits[0].argmax(-1).tolist()
        o, q, k = [], None, len(x) / 16000 / len(p)
        for i, c in enumerate(p):
            if c != q and not self.v[c].startswith('<'): o += [(z, i * k) for z in reduit(self.v[c])]
            q = c
        return o
def apparier(A, B):   # alignement global (Needleman-Wunsch) → {position dans A : position dans B} des sons identiques ; difflib se perd quand une date se répète
    import numpy as np
    b = np.array(list(B) or [''], dtype='U1')[:len(B)]; J = np.arange(len(B) + 1); S = np.zeros((len(A) + 1, len(B) + 1), int); S[0] = -J; lien = {}
    for i, a in enumerate(A, 1):
        S[i, 0] = -i; S[i, 1:] = np.maximum(S[i - 1, :-1] + np.where(b == a, 2, -1), S[i - 1, 1:] - 1); S[i] = np.maximum.accumulate(S[i] + J) - J
    i, j = len(A), len(B)
    while i and j:
        if S[i, j] == S[i - 1, j - 1] + (2 if A[i - 1] == B[j - 1] else -1):
            i -= 1; j -= 1
            if A[i] == B[j]: lien[i] = j
        elif S[i, j] == S[i - 1, j] - 1: i -= 1
        else: j -= 1
    return lien
def aligner(P, H, duree):   # P : phonèmes attendus de chaque phrase ; H : entendus → (ressemblance de la phrase la plus faible, instant de chaque phrase, correspondance, plus long passage sauté)
    A = ''.join(P); lien = apparier(A, ''.join(h for h, _ in H)); trou = i0 = j0 = 0
    for i in [k for k in sorted(lien) if lien.get(k + 1) == lien[k] + 1 and lien.get(k + 2) == lien[k] + 2] + [len(A)]:   # trois sons de suite : passage reconnu pour sûr
        j = lien.get(i, len(H)); trou = max(trou, i - i0 - (j - j0)); i0, j0 = i + 3, j + 3
    r, T, a = 1.0, [], 0
    for p in P:
        z = [i for i in range(a, a + len(p)) if i in lien]; r = min(r, (len(z) + 2) / (len(p) + 2))
        T.append(max(0.0, H[lien[z[0]]][1] - .12 - .06 * (z[0] - a)) if z else None); a += len(p)
    T[0] = 0.0
    for j in range(1, len(T)): T[j] = max(T[j - 1] + .2, T[j] if T[j] is not None else T[j - 1] + duree / len(T))
    return round(r, 2), T, lien, trou
def notes_noms(o, P, PH, lien):   # P : phrases écrites ; PH : leurs phonèmes attendus → {nom: part de ses phonèmes entendus}
    N, a = {}, 0
    for p, ph in zip(P, PH):
        for m in RE.finditer(parle(p)):
            q = o.attendu(NOMS[m[0]]); k = ph.find(q)
            if k >= 0 and len(q) > 2: N[m[0]] = min(N.get(m[0], 1), sum(i in lien for i in range(a + k, a + k + len(q))) / len(q))
        a += len(ph)
    return N
def essai():
    assert nombres('Vers 2334, 1,8 million, 45000 ans') == 'Vers deux mille trois cent trente-quatre, un virgule huit million, quarante-cinq mille ans'
    r, T, _, trou = aligner(['abcdefgh', 'ijklmnop'], [(c, i / 10) for i, c in enumerate('abcdefghijklmnop')], 1.6); assert r == 1 and trou == 0 and T[0] == 0 and abs(T[1] - .68) < .01
    assert aligner(['abcdefgh', 'ijklmnop'], [(c, i / 10) for i, c in enumerate('abcdefgh')], .8)[0] < .3   # phrase absente
    assert aligner(['abcdefghijklmnop'], [(c, i / 10) for i, c in enumerate('abcdmnop')], .8)[3] == 8   # passage sauté
    d = 'en1878puisonen1879puisdeuxen1880fin'; assert len(apparier(d, d[:9] + d[18:])) == len(d) - 9   # dates qui se ressemblent
    assert dire('Homo sapiens à Dmanisi. Bolívar et les māori') == 'Homo sapiensse ad-manissi. Bolivar et les maori'
    assert phrases('Selon G. A. Robinson, non. En 146 av. J.-C. Rome gagne.') == ['Selon G. A. Robinson, non.', 'En 146 av. J.-C.', 'Rome gagne.']

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('lot', nargs='?', default='films'); ap.add_argument('--filtre', default=''); ap.add_argument('--majeurs', action='store_true'); ap.add_argument('--part', default='0/1'); ap.add_argument('--sortie', default=ICI + '/audio')
    o = ap.parse_args(); essai(); k, n = map(int, o.part.split('/')); os.makedirs(o.sortie, exist_ok=True); idx = o.sortie + '/index.json'
    lire = lambda: json.load(open(idx, encoding='utf-8')) if os.path.exists(idx) else {}
    lot = json.load(open(ICI + '/scripts/%s.json' % o.lot, encoding='utf-8')); I = lire(); F = []
    for i, x in enumerate(lot):
        if i % n != k or o.majeurs and not x.get('majeur'): continue   # partage fixe : deux processus ne prennent jamais le même texte
        P = phrases(x['texte'] if o.lot == 'films' else x['voix']); D = [dire(p) for p in P]; h = hashlib.md5(json.dumps([VOIX, MODELE, P, D]).encode()).hexdigest()[:10]
        if x['id'].startswith(o.filtre) and not (I.get(x['id'], {}).get('h') == h and os.path.exists(o.sortie + '/' + x['id'] + '.mp3')): F.append((x['id'], P, D, h))
    if F:
        import torch; torch.set_num_threads(1)   # un fil par processus : lancer autant de parts que de cœurs
        from pocket_tts import TTSModel
        m = TTSModel.load_model(language=MODELE, quantize=o.lot != 'films')   # quantifié : 1,8 fois plus rapide, même hauteur, timbre à 0,7 dB près (24 décembre 2026)
        voix = m.get_state_for_audio_prompt(VOIX); ore = Oreille(); hz = m.sample_rate
    for id_, P, D, h in F:
        PH = [ore.attendu(d) for d in D]; best = None; brut = set()
        for graine in range(10):
            if graine >= (3 if o.lot == 'films' else 2) and best[1] >= .7 and not best[5]: break   # au-delà : une phrase n'est toujours pas passée
            torch.manual_seed(graine); a = m.generate_audio(voix, ' '.join(dire(p, brut) for p in P)).reshape(-1).numpy(); r, T, lien, trou = aligner(PH, ore.entendu(a, hz), len(a) / hz)
            N = notes_noms(ore, P, PH, lien); mal = {n for n, v in N.items() if v < .5}; note = r + (sum(N.values()) / len(N) if N else 1) - .3 * len(mal) - .5 * (trou >= 8)
            if best is None or note > best[0]: best = note, r, T, a, mal, trou >= 8
            if r >= .7 and not mal and trou < 8: break
            brut ^= mal
        _, r, T, a, mal, trou = best; S = []
        for t, p in zip(T, P):
            if S and len(S[-1][1]) + len(p) < 110 and len(S[-1][1]) < 60: S[-1][1] += ' ' + p   # phrases courtes : un seul sous-titre
            else: S.append([round(t, 2), p])
        w = io.BytesIO()
        with wave.open(w, 'wb') as q: q.setnchannels(1); q.setsampwidth(2); q.setframerate(hz); q.writeframes((a.clip(-1, 1) * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '-', '-af', 'loudnorm=I=-17:TP=-2:LRA=9', '-ar', '24000', '-ac', '1', '-b:a', '56k' if o.lot == 'films' else '40k', '-map_metadata', '-1', o.sortie + '/' + id_ + '.mp3'], input=w.getvalue(), check=True)
        with open('/tmp/voix.verrou', 'w') as v:   # plusieurs processus écrivent le même index
            fcntl.flock(v, fcntl.LOCK_EX); I = lire(); I[id_] = {'d': round(len(a) / hz, 2), 'h': h, 'r': r, 's': S, **({'n': sorted(mal)} if mal else {})}; json.dump(I, open(idx, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
        print(id_, r, 'À ÉCOUTER' if r < .6 or trou else '', 'noms à revoir : ' + ', '.join(sorted(mal)) if mal else '', flush=True)
    I = lire(); L = [I[x['id']] for x in lot if x['id'] in I]; print(len(F), 'enregistré(s),', len(L), 'sur', len(lot), ';', round(sum(x['d'] for x in L) / 60, 1), 'min ; phrase la plus faible :', min((x.get('r', 0) for x in L), default=0))
