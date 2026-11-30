"""Remove the white background residue around AI face sprites (Xavier 2026-11-30 07:21: white edges on the dark-skinned
cop's face). Bright pixels within R px of transparency lose their alpha; semi-transparent bright pixels too.
usage: python3 tools/defringe_faces.py assets/faces/sprites/05_intimidating [R=3]"""
import sys, glob, numpy as np
from PIL import Image, ImageFilter
d = sys.argv[1]; R = int(sys.argv[2]) if len(sys.argv) > 2 else 3
n = 0
for f in sorted(glob.glob(d + '/*.png')):
    im = Image.open(f).convert('RGBA'); A = np.array(im).astype(np.int32); a = A[..., 3]
    clear = Image.fromarray(((a < 30) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * R + 1))
    near = np.array(clear) > 0
    bright = A[..., :3].min(-1) > 150
    kill = bright & (near | ((a > 0) & (a < 230)))
    if kill.any():
        A[..., 3][kill] = 0; Image.fromarray(A.astype(np.uint8), 'RGBA').save(f); n += 1
print(n, 'sprites defringed in', d)
