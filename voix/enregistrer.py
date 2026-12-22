#!/usr/bin/env python3
"""Voix de l'atlas : enregistre voix/scripts/<lot>.json avec Piper (voix française synthétique, hors ligne) → voix/audio/<id>.mp3 et voix/audio/index.json.
  pip install piper-tts  (ffmpeg nécessaire)
  python3 voix/enregistrer.py films [--voix siwis|jessica|pierre] [--filtre film-europe]   seuls les textes changés sont refaits
  python3 voix/enregistrer.py --noms        transcription phonétique des noms propres, pour compléter prononciation.py
index.json : id → {d: durée (s), h: empreinte, s: [[instant, sous-titre], …]} ; les phrases sont dites une par une, d'où des instants exacts.
Modèles : dépôt officiel de Piper et sa copie sherpa-onnx sur GitHub, gardés dans voix/.cache (non versionné)."""
import argparse, hashlib, io, json, os, re, subprocess, sys, tarfile, urllib.request, wave
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
from voix import parle
from prononciation import NOMS
VOIX = {'siwis': ('siwis', None), 'jessica': ('upmc', 0), 'pierre': ('upmc', 1)}   # SIWIS : CC BY 4.0 ; UPMC : CC BY-SA 4.0
URL = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-fr_FR-%s-medium.tar.bz2'
LENTEUR, PAUSE = 1.08, .42   # débit un peu posé ; silence entre deux phrases (s)
RE = re.compile('|'.join(r'(?<![\w-])' + re.escape(k) + r"(?![\w-])" for k in sorted(NOMS, key=len, reverse=True)))
# homographes que espeak-ng tranche mal : l'est (point cardinal), fils (enfants), os au pluriel, essaiment
PIEGES = [(r"(?<=[ld]')[Ee]st\b", 'este'), (r'\b(côte|rive|Côte) est\b', r'\1 este'), (r'\b(petits?-)?fils\b', r'\1fisse'), (r'\b([Dd]es|[Ll]eurs|[Ll]es) os\b', r'\1 eaux'), (r'\bessaiment\b', 'essaime')]
def dire(t):
    t = parle(t).replace("Tu'i", 'Tui')
    for a, b in PIEGES: t = re.sub(a, b, t)
    return RE.sub(lambda m: NOMS[m[0]], t)
def phrases(t):   # même coupure que le moteur des films
    o, a = [], 0
    for m in re.finditer(r'[.!?»]\s+(?=[«A-ZÀ-ÖØ-Þ])', t):
        if not re.search(r'\b(av|apr|env|cf|St|S)\.$', t[a:m.start() + 1]): o.append(t[a:m.start() + 1].strip()); a = m.end()
    return [x for x in o + [t[a:].strip()] if x]
def modele(nom):
    d = ICI + '/.cache'; f = d + '/fr_FR-%s-medium.onnx' % nom
    if not os.path.exists(f):
        os.makedirs(d, exist_ok=True)
        with tarfile.open(fileobj=io.BytesIO(urllib.request.urlopen(URL % nom).read())) as t:
            for m in t.getmembers():
                b = os.path.basename(m.name)
                if m.isfile() and (b.endswith(('.onnx', '.onnx.json')) or b == 'MODEL_CARD'): open(d + '/' + (nom + '-' if b == 'MODEL_CARD' else '') + b, 'wb').write(t.extractfile(m).read())
    from piper import PiperVoice
    return PiperVoice.load(f)
def noms(v):
    vus = {}
    for x in json.load(open(ICI + '/scripts/films.json', encoding='utf-8')):
        for ph in phrases(x['texte']):
            for m in re.finditer(r"[A-ZÀ-ÖØ-Þ][\w'-]*\w", parle(ph)): vus[m[0]] = 1
    for k in sorted(vus): i = ''.join(''.join(s) for s in v.phonemize(dire(k))); print(k + ('' if dire(k) == k else ' > ' + dire(k)), i, '  <-- son étranger' if re.search('[ɹʊθðʌɒɐɜɪ]|ɾ', i) else '')
if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('lot', nargs='?', default='films'); ap.add_argument('--voix', default='siwis', choices=VOIX); ap.add_argument('--filtre', default=''); ap.add_argument('--noms', action='store_true'); ap.add_argument('--sortie', default=ICI + '/audio')
    o = ap.parse_args(); nom, loc = VOIX[o.voix]; v = modele(nom)
    if o.noms: noms(v); sys.exit()
    from piper import SynthesisConfig
    cfg = SynthesisConfig(speaker_id=loc, length_scale=LENTEUR); hz = v.config.sample_rate; os.makedirs(o.sortie, exist_ok=True)
    idx_f = o.sortie + '/index.json'; IDX = json.load(open(idx_f, encoding='utf-8')) if os.path.exists(idx_f) else {}
    lot = json.load(open(ICI + '/scripts/%s.json' % o.lot, encoding='utf-8')); faits = 0
    for x in lot:
        if not x['id'].startswith(o.filtre): continue
        P = phrases(x['texte']); D = [dire(p) for p in P]; f = o.sortie + '/' + x['id'] + '.mp3'
        h = hashlib.md5(json.dumps([o.voix, LENTEUR, PAUSE, P, D]).encode()).hexdigest()[:10]
        if IDX.get(x['id'], {}).get('h') == h and os.path.exists(f): continue
        pcm, t, S = b'', 0.0, []
        for p, q in zip(P, D):
            if S and len(S[-1][1]) + len(p) < 110 and len(S[-1][1]) < 60: S[-1][1] += ' ' + p   # phrases courtes : un seul sous-titre
            else: S.append([round(t, 2), p])
            a = b''.join(c.audio_int16_bytes for c in v.synthesize(q, cfg)); assert len(a) > hz * .2, (x['id'], q)
            pcm += a + b'\0\0' * int(hz * PAUSE); t = len(pcm) / 2 / hz
        w = io.BytesIO()
        with wave.open(w, 'wb') as k: k.setnchannels(1); k.setsampwidth(2); k.setframerate(hz); k.writeframes(pcm)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '-', '-af', 'loudnorm=I=-17:TP=-2:LRA=9', '-ar', '22050', '-ac', '1', '-b:a', '48k', '-map_metadata', '-1', f], input=w.getvalue(), check=True)
        IDX[x['id']] = {'d': round(t - PAUSE, 2), 'h': h, 's': S}; faits += 1
        json.dump(IDX, open(idx_f, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
    ids = {x['id'] for x in lot}; print(faits, 'enregistré(s),', len(ids & set(IDX)), 'sur', len(ids), ';', round(sum(IDX[i]['d'] for i in ids if i in IDX) / 60, 1), 'min')
