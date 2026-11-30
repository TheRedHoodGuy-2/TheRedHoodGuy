#!/usr/bin/env python3
"""tools/sfxjson2cues.py <editor_export.json> <topic>  ->  topics/<topic>/sfx/cues2.json
Converts an export from tools/sfx_editor.html (Xavier's SFX timeline: t / lane / file / gainDb / pan / note)
into the sfxmix2.py cue format. Per the doctrine (DIRECTOR_NOTES 2026-11-30 10:01): every cue is loudness-
normalised by sfxmix2 anyway; the editor's dB slider maps onto 'vol' relative to the -6 dB reference, so what he
set quieter stays relatively quieter, and nothing is overbearing. Lanes map to defaults:
  sfx  (diegetic) vol 1.0, meme (funny) vol 1.15, cam (camera) vol 0.8 + fin .05.
Files are looked up in topics/<t>/sfx/src/ then library/sfx_xavier/ then library/sfx/ (drop any the lookup misses
and list them so Xavier can send them; names must match his editor bin).
"""
import json, os, sys

exp, topic = sys.argv[1], sys.argv[2]
T = f'topics/{topic}/sfx'
os.makedirs(f'{T}/src', exist_ok=True)
data = json.load(open(exp))
out, missing = [], []
LANE = {'sfx': {'vol': 1.0}, 'meme': {'vol': 1.15}, 'cam': {'vol': 0.8, 'fin': .05}}
for c in sorted(data['cues'], key=lambda c: c['t']):
    found = None
    for p in (f"{T}/src/{c['file']}", f"library/sfx_xavier/{c['file']}", f"library/sfx/{c['file']}", c['file']):
        if os.path.exists(p): found = p; break
    if not found: missing.append(c['file'])
    cue = {'t': round(c['t'], 3), 'f': found or c['file'], 'name': (c.get('note') or c['file']).strip() or c['file']}
    cue.update(LANE.get(c.get('lane', 'sfx'), LANE['sfx']))
    # editor dB is relative to its -6 reference; fold into vol so his relative levels survive normalisation
    cue['vol'] = round(cue['vol'] * 10 ** ((c.get('gainDb', -6) + 6) / 20), 3)
    if c.get('pan'): cue['pan'] = c['pan']
    out.append(cue)
json.dump(out, open(f'{T}/cues2.json', 'w'), indent=1)
print(f"wrote {T}/cues2.json: {len(out)} cues ({sum(1 for c in out if True)} total)")
if missing:
    print("MISSING sounds (ask Xavier to send these files, then drop them in topics/%s/sfx/src/):" % topic)
    for m in sorted(set(missing)): print("  -", m)
