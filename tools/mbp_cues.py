"""M/B/P lip closures without Rhubarb (2026-11-30): CMU dict phones (pip `pronouncing`) spread evenly across each
word's whisper timing; every M / B / P phone start becomes a Rhubarb-style 'A' cue that tools/flap.py reads.
usage: python3 tools/mbp_cues.py topics/<t>/voice/words.json out_cues.json"""
import sys, json, re, pronouncing
words = json.load(open(sys.argv[1]))['words']
cues = []
for w in words:
    key = re.sub(r"[^a-z']", '', w['w'].lower())
    ph = pronouncing.phones_for_word(key)
    if not ph:
        continue
    p = [re.sub(r'\d', '', x) for x in ph[0].split()]
    d = (w['e'] - w['s']) / len(p)
    for i, x in enumerate(p):
        if x in ('M', 'B', 'P'):
            cues.append({'start': round(w['s'] + i * d, 3), 'end': round(w['s'] + (i + 1) * d, 3), 'value': 'A'})
json.dump({'mouthCues': cues}, open(sys.argv[2], 'w'))
print(len(cues), 'M/B/P closures')
