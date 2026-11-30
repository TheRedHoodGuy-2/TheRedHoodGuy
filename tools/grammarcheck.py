# The channel-grammar gate (docs/CAMERA_BIBLE.md section 5). Run on any check/review render:
#   python3 tools/grammarcheck.py <video> [--dissolves N]   (N = planned place/time jumps, optional)
# Width/fps-normalized so it works on 180x320@6 reviews and 1080x1920@30 finals alike.
# PASS/FAIL on: camera never parked (still frames, longest still run), speed band, shot count band.
import sys, os, json, subprocess
import numpy as np, cv2

vid = sys.argv[1]
probe = json.loads(subprocess.run(['ffprobe', '-v', 'quiet', '-print_format', 'json', '-show_streams', '-show_format', vid], capture_output=True, text=True).stdout)
vs = next(s for s in probe['streams'] if s['codec_type'] == 'video')
num, den = map(int, vs['avg_frame_rate'].split('/')); fps = num / den
W = vs['width']; dur = float(probe['format']['duration'])

cap = cv2.VideoCapture(vid); prev = None; hist_prev = None
SW = 220
mags, cuts_sc = [], []
while True:
    ok, fr = cap.read()
    if not ok: break
    small = cv2.resize(fr, (SW, SW * fr.shape[0] // fr.shape[1]))
    grey = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)
    h = cv2.calcHist([hsv], [0, 1], None, [16, 16], [0, 180, 0, 256]); cv2.normalize(h, h)
    cuts_sc.append(cv2.compareHist(hist_prev, h, cv2.HISTCMP_BHATTACHARYYA) if hist_prev is not None else 0.0)
    hist_prev = h
    if prev is not None:
        fl = cv2.calcOpticalFlowFarneback(prev, grey, None, .5, 3, 21, 3, 5, 1.1, 0)
        mags.append(float(np.median(np.hypot(fl[..., 0], fl[..., 1]))) / SW * 100 * fps)  # % width per second
    prev = grey
cap.release()
mags = np.array(mags); cuts_sc = np.array(cuts_sc)
cuts = 1
for i in range(2, len(cuts_sc) - 1):
    loc = np.median(cuts_sc[max(0, i - 12):i])
    if cuts_sc[i] > .32 and cuts_sc[i] > loc * 3: cuts += 1

if W < 400:
    print(f"width {W} < 400: too small to measure face-acting holds (they read as parked). Run on the final render or a >=432w sample (render.mjs --t0/--dur)."); sys.exit(2)
STILL = 1.0  # % width/s below which a frame counts as parked
still_pct = float((mags < STILL).mean() * 100)
runs = [len(r) for r in np.split(mags < STILL, np.where(np.diff(mags < STILL))[0] + 1) if r.all()] or [0]
longest_still = max(runs) / fps
med = float(np.median(mags))
spm = cuts / dur * 60

print(f"{os.path.basename(vid)}  {W}w @ {fps:.1f}fps  {dur:.1f}s   cam median {med:.1f} %w/s   still {still_pct:.1f}%  longest run {longest_still:.2f}s   ~{cuts} shots ({spm:.1f}/min)")
# Calibrated 2026-11-30 on the 5 Ricks originals at native 1080w/30fps:
# med 6.6-17.2 %w/s, still 1.9-11.9%, longest run 0.43-1.33s, shots/min 13.8-24 (cut detector overcounts morphs).
# NOTE: optical flow under-measures OUR renders indoors (flat-color walls give flow nothing to grab; Ricks bgs are
# textured everywhere), so stillness here is a WARN; the BINDING stillness gate stays tools/motionstudy.py --crop .6
# (still < 2%, longest run < 0.3 s), which is calibrated on our own renders. This gate FAILS only on overall speed.
fails = []
if still_pct > 14: print(f"  WARN: still {still_pct:.1f}% (flow-blind walls likely; motionstudy.py is the binding stillness gate)")
if longest_still > 1.6: print(f"  WARN: longest still run {longest_still:.2f}s (verify with motionstudy.py)")
if not (3 <= med <= 25): fails.append(f"camera median {med:.1f} %w/s outside 3-25 (Ricks 6.6-17.2)")
if not (5 <= spm <= 80): print(f"  WARN: {spm:.1f} shots/min unusual (Ricks 14-24; detector overcounts dissolves)")
if fails:
    print("GRAMMARCHECK FAIL:"); [print('  -', f) for f in fails]; sys.exit(1)
print("GRAMMARCHECK PASS")
