#!/usr/bin/env python3
"""tools/sfxmix2.py <topic> [dur]  ->  out/<topic>_final_mix.wav  (voice + SFX + music, balanced, loudnorm -14 LUFS)

Cue sheet: topics/<topic>/sfx/cues2.json, a list of dicts:
  t      start time in the video (s)
  f      source file (repo-relative path, or a bare name looked up in topics/<t>/sfx/src then library/sfx_xavier)
  vol    gain AFTER per-cue loudness normalisation (1.0 = sits ~4 dB under the narrator)
  ss     start offset inside the source (s), len: how much of it to use (s)
  pan    -1 (left) .. 1 (right): put the sound where its maker is on screen
  lp     lowpass Hz (muffled / far away / out of focus)
  env    [[t_abs, gain], ...] volume automation in VIDEO time (linear between points, held outside)
  rev    true = play reversed (a reversed impact is a riser)
  fin / fout  fade in / out seconds (fout default .12; set .02 for an abrupt cut)
  name   what it is
Every cue is levelled to the same loudness first (Xavier 2026-11-28: normalise, pan, dampen so nothing clashes),
then music sits under the voice with sidechain ducking, plus an optional music envelope (MUSIC_ENV in the cue file's
companion topics/<t>/sfx/music.json: {"vol_db": -11, "env": [[t, gain], ...], "lp": [[t0, t1, hz]]}).
"""
import json, math, os, re, subprocess, sys, tempfile

topic = sys.argv[1]; T = f'topics/{topic}'
dur = float(sys.argv[2]) if len(sys.argv) > 2 else float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{T}/voice/voice.wav']).decode())
cues = json.load(open(f'{T}/sfx/cues2.json'))
mcfg = json.load(open(f'{T}/sfx/music.json')) if os.path.exists(f'{T}/sfx/music.json') else {}
music = mcfg.get('file', 'library/music/regular_bg_temporex_numbers.mp3')
tmp = tempfile.mkdtemp(prefix='sfx2_')

def find(f):
    for p in (f, f'{T}/sfx/src/{f}', f'library/sfx_xavier/{f}'):
        if os.path.exists(p): return p
    raise SystemExit(f'missing sound: {f}')

def env_expr(pts, t0):
    """piecewise-linear gain over cue-local time t (pts in video time)"""
    pts = sorted([(a - t0, g) for a, g in pts])
    e = f'{pts[-1][1]}'
    for (a, ga), (b, gb) in reversed(list(zip(pts, pts[1:]))):
        e = f'if(lt(t,{b:.4f}),{ga}+({gb}-{ga})*(t-{a:.4f})/{max(b - a, 1e-4):.4f},{e})'
    return f'if(lt(t,{pts[0][0]:.4f}),{pts[0][1]},{e})'

def mean_db(path):
    out = subprocess.run(['ffmpeg', '-v', 'info', '-i', path, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = re.search(r'mean_volume: (-?[\d.]+) dB', out); return float(m.group(1)) if m else -30.0

TARGET = -23.0   # every cue's mean level before its vol (dBFS); narrator sits ~-19 mean
parts = []
for i, c in enumerate(cues):
    src = find(c['f']); raw = f'{tmp}/r{i:03d}.wav'; out = f'{tmp}/c{i:03d}.wav'
    ss, ln = c.get('ss', 0), c.get('len', 30)
    pre = [f'atrim={ss}:{ss + ln}', 'asetpts=N/SR/TB']
    if c.get('rev'): pre.append('areverse')
    pre += ['aresample=48000', 'aformat=channel_layouts=mono']
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', ','.join(pre), raw], check=True)
    g = TARGET - mean_db(raw)
    real = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw]).decode())
    f = [f'volume={g:.2f}dB', f'volume={c.get("vol", 1.0)}']
    if c.get('lp'): f.append(f'lowpass=f={c["lp"]}')
    if c.get('fin'): f.append(f'afade=t=in:d={c["fin"]}')
    fo = c.get('fout', .12); f.append(f'afade=t=out:st={max(0, real - fo):.3f}:d={fo}')
    if c.get('env'): f.append(f"volume='{env_expr(c['env'], c['t'])}':eval=frame")
    p = c.get('pan', 0); a = (p + 1) * math.pi / 4
    f.append(f'pan=stereo|c0={math.cos(a) * math.sqrt(2):.3f}*c0|c1={math.sin(a) * math.sqrt(2):.3f}*c0')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', ','.join(f), out], check=True)
    parts.append((c['t'], out))

# SFX bus
ins, fl = [], []
for k, (t, p) in enumerate(parts):
    ins += ['-i', p]; ms = int(round(t * 1000)); fl.append(f'[{k}:a]adelay={ms}|{ms}[s{k}]')
fl.append(''.join(f'[s{k}]' for k in range(len(parts))) + f'amix=inputs={len(parts)}:normalize=0:duration=longest,apad,atrim=0:{dur}[o]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fl), '-map', '[o]', f'{tmp}/sfx.wav'], check=True)

# music: level, optional automation + lowpass windows, sidechain-ducked by the voice
mv = mcfg.get('vol_db', -11)
mf = [f'atrim=0:{dur}', 'asetpts=N/SR/TB', 'aresample=48000', 'aformat=channel_layouts=stereo', f'volume={mv}dB']
if mcfg.get('env'): mf.append(f"volume='{env_expr(mcfg['env'], 0)}':eval=frame")
for a, b, hz in mcfg.get('lp', []): mf.append(f"lowpass=f={hz}:enable='between(t,{a},{b})'")
mf.append(f'afade=t=out:st={dur - 1}:d=1')
graph = (f"[0:a]{','.join(mf)}[m];"
         f"[1:a]aresample=48000,aformat=channel_layouts=stereo,asplit=3[v][vk][vk2];"
         f"[m][vk]sidechaincompress=threshold=0.04:ratio=3:attack=15:release=350:makeup=1[md];"
         f"[2:a]aresample=48000,aformat=channel_layouts=stereo[s0];"
         f"[s0][vk2]sidechaincompress=threshold=0.05:ratio=4:attack=8:release=220:makeup=1[s];"   # SFX tuck under a spoken word, full punch in the gaps
         f"[v][md][s]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.89:level=false[o]")
os.makedirs('out', exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-stream_loop', '-1', '-i', music, '-i', f'{T}/voice/voice.wav', '-i', f'{tmp}/sfx.wav',
                '-filter_complex', graph, '-map', '[o]', '-ar', '48000', f'out/{topic}_final_mix.wav'], check=True)
subprocess.run(['cp', f'{tmp}/sfx.wav', f'out/{topic}_sfxbus.wav'])
print('wrote', f'out/{topic}_final_mix.wav', len(parts), 'cues; music', mv, 'dB')
