# Reference-video measurement (Xavier 2026-11-30: study the RicksClips3000 top 10 down to exact values).
# Measures, per video, at the video's NATIVE fps (no skipped frames):
#   - cuts (histogram distance) -> shots with exact frame ranges
#   - per-frame global camera motion: optical-flow median (px/frame, direction), zoom (flow divergence: push in + / pull out -)
#   - subject-vs-camera motion split (center crop flow vs frame median)
#   - still frames (motion below threshold), per shot and total
#   - look: brightness, saturation, black %, top %, warmth per shot (lookmeter metrics)
#   - audio: RMS envelope + onset peaks (SFX hits), aligned to shots
# Output: <out>/<name>.json (full numbers) + <out>/<name>.md (readable per-shot table).
# Usage: python3 tools/refmeasure.py video.mp4 out_dir
import sys, os, json, subprocess
import numpy as np, cv2

vid, outdir = sys.argv[1], sys.argv[2]
os.makedirs(outdir, exist_ok=True)
name = os.path.splitext(os.path.basename(vid))[0]

probe = json.loads(subprocess.run(['ffprobe', '-v', 'quiet', '-print_format', 'json', '-show_streams', '-show_format', vid], capture_output=True, text=True).stdout)
vs = next(s for s in probe['streams'] if s['codec_type'] == 'video')
num, den = map(int, vs['avg_frame_rate'].split('/')); fps = num / den
W, H = vs['width'], vs['height']; dur = float(probe['format']['duration'])

cap = cv2.VideoCapture(vid)
prev = prev_hsv = None; frames = 0
hist_prev = None
cutscore, flowmag, flowang, flowzoom, submag, look = [], [], [], [], [], []
SW = 240  # analysis width
while True:
    ok, fr = cap.read()
    if not ok: break
    small = cv2.resize(fr, (SW, SW * H // W))
    grey = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)
    h = cv2.calcHist([hsv], [0, 1], None, [16, 16], [0, 180, 0, 256]); cv2.normalize(h, h)
    cutscore.append(cv2.compareHist(hist_prev, h, cv2.HISTCMP_BHATTACHARYYA) if hist_prev is not None else 0.0)
    hist_prev = h
    if prev is not None:
        fl = cv2.calcOpticalFlowFarneback(prev, grey, None, .5, 3, 21, 3, 5, 1.1, 0)
        fx, fy = fl[..., 0], fl[..., 1]
        mag = np.hypot(fx, fy)
        m = float(np.median(mag)) * W / SW                       # px/frame at native res, background-ish (median)
        ang = float(np.degrees(np.arctan2(np.median(fy), np.median(fx))))
        hh, ww = fx.shape; X = (np.arange(ww) - ww / 2); Y = (np.arange(hh) - hh / 2)[:, None]
        r2 = X**2 + Y**2 + 1e-6
        zoom = float(np.median((fx * X + fy * Y) / np.sqrt(r2)))  # + = outward flow = push-in
        c = mag[hh//4:3*hh//4, ww//4:3*ww//4]
        sub = float(np.median(c)) * W / SW
        flowmag.append(m); flowang.append(ang); flowzoom.append(zoom); submag.append(sub)
    else:
        flowmag.append(0); flowang.append(0); flowzoom.append(0); submag.append(0)
    v = hsv[..., 2].astype(np.float32) / 255; s = hsv[..., 1].astype(np.float32) / 255
    b, g, r = [small[..., i].astype(np.float32).mean() for i in range(3)]
    look.append([float(v.mean()), float(s.mean()), float((v < .06).mean()), float((v > .85).mean()), float((r - b) / 255)])
    prev = grey; frames += 1
cap.release()
cutscore = np.array(cutscore); flowmag = np.array(flowmag); flowzoom = np.array(flowzoom); submag = np.array(submag); look = np.array(look)

# cuts: Bhattacharyya spike well above local level
cuts = [0]
for i in range(2, frames - 1):
    loc = np.median(cutscore[max(0, i - 12):i])
    if cutscore[i] > .32 and cutscore[i] > loc * 3 and i - cuts[-1] >= int(fps * .22): cuts.append(i)
cuts.append(frames)

# audio: RMS + onsets
wav = os.path.join(outdir, '_a.npy')
subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-i', vid, '-ac', '1', '-ar', '16000', '-f', 'f32le', '/tmp/_ref_a.f32'])
a = np.fromfile('/tmp/_ref_a.f32', np.float32)
hop = int(16000 / fps)
rms = np.array([float(np.sqrt((a[i*hop:(i+1)*hop]**2).mean() + 1e-12)) for i in range(frames)])
flux = np.diff(rms, prepend=rms[0]); on = []
for i in range(2, frames - 1):
    if flux[i] > .02 and flux[i] == max(flux[max(0, i-3):i+3]): on.append(i)

STILL = .35  # px/frame at native res below which the frame counts as still
shots = []
for k in range(len(cuts) - 1):
    a0, a1 = cuts[k], cuts[k + 1]
    if a1 - a0 < 2: continue
    fm = flowmag[a0+1:a1]; fz = flowzoom[a0+1:a1]; sm = submag[a0+1:a1]; lk = look[a0:a1].mean(0)
    pct = lambda x: float(np.percentile(fm, x)) if len(fm) else 0
    shots.append({
        'i': k, 'f0': int(a0), 'f1': int(a1), 't0': round(a0 / fps, 2), 'dur': round((a1 - a0) / fps, 2),
        'cam_px_med': round(float(np.median(fm)), 2), 'cam_px_p90': round(pct(90), 2), 'cam_px_min': round(float(fm.min()) if len(fm) else 0, 2),
        'zoom_med': round(float(np.median(fz)), 3),          # + push, - pull
        'subj_px_med': round(float(np.median(sm)), 2),
        'still_frames': int((fm < STILL).sum()), 'longest_still_run': int(max([len(r) for r in np.split(fm < STILL, np.where(np.diff(fm < STILL))[0] + 1) if r.all()] + [0])),
        'speed_profile': [round(float(np.median(fm[max(0,int(len(fm)*q/5)):int(len(fm)*(q+1)/5)] if len(fm) else [0])), 2) for q in range(5)],
        'bright': round(float(lk[0]), 2), 'sat': round(float(lk[1]), 2), 'black': round(float(lk[2]), 2), 'top': round(float(lk[3]), 2), 'warm': round(float(lk[4]), 2),
        'onsets': [round(i / fps, 2) for i in on if a0 <= i < a1],
    })
res = {'name': name, 'fps': round(fps, 3), 'w': W, 'h': H, 'dur': round(dur, 2), 'frames': frames,
       'cuts': len(shots), 'avg_shot': round(dur / max(1, len(shots)), 2),
       'still_pct': round(float((flowmag[1:] < STILL).mean() * 100), 1),
       'cam_px_med_video': round(float(np.median(flowmag[1:])), 2), 'shots': shots}
json.dump(res, open(os.path.join(outdir, name + '.json'), 'w'), indent=1)
md = [f"# {name}  {W}x{H} @ {fps:.2f} fps, {dur:.1f} s, {frames} frames, {len(shots)} shots (avg {res['avg_shot']} s), still {res['still_pct']}%",
      '', '| # | t0 | dur | cam px/f (med/p90/min) | zoom | subj px/f | still f (run) | speed profile (5ths) | bright/sat/black/top/warm | sfx |',
      '|---|----|-----|------------------------|------|-----------|---------------|----------------------|---------------------------|-----|']
for s in shots:
    md.append(f"| {s['i']} | {s['t0']} | {s['dur']} | {s['cam_px_med']}/{s['cam_px_p90']}/{s['cam_px_min']} | {s['zoom_med']} | {s['subj_px_med']} | {s['still_frames']} ({s['longest_still_run']}) | {' '.join(map(str, s['speed_profile']))} | {s['bright']}/{s['sat']}/{s['black']}/{s['top']}/{s['warm']} | {len(s['onsets'])} |")
open(os.path.join(outdir, name + '.md'), 'w').write('\n'.join(md) + '\n')
print(name, f"{fps:.2f}fps {frames}f {len(shots)} shots, still {res['still_pct']}%, cam med {res['cam_px_med_video']}px/f")
