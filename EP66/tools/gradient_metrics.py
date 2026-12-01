"""Gradient review metrics on background-only renders: hard-edge and split-screen detection."""
import sys, glob, json, subprocess, numpy as np
res = []
for f in sorted(glob.glob(sys.argv[1] + '/bg_*.png')):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', 'scale=270:480', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(480, 270, 3).astype(float)
    # step between neighbouring pixels (8-bit units, 4× downscale so one step spans 4 source px)
    dx = np.abs(np.diff(a, axis=1)).max(axis=2); dy = np.abs(np.diff(a, axis=0)).max(axis=2)
    colmean = a.mean(axis=0); colstep = np.abs(np.diff(colmean, axis=0)).max()
    L, R = a[:, :135].mean(axis=(0, 1)), a[:, 135:].mean(axis=(0, 1))
    pinkness = lambda c: c[0] - c[2]          # >0 pinker, <0 bluer
    res.append({'file': f.split('/')[-1], 'max_neighbour_step': float(max(dx.max(), dy.max())), 'p99_step': float(np.percentile(np.r_[dx.ravel(), dy.ravel()], 99)),
                'max_column_mean_step': float(colstep), 'left_mean_rgb': [round(x) for x in L], 'right_mean_rgb': [round(x) for x in R],
                'left_minus_right_pinkness': round(float(pinkness(L) - pinkness(R)), 1), 'min_rgb': [int(x) for x in a.reshape(-1, 3).min(0)], 'max_rgb': [int(x) for x in a.reshape(-1, 3).max(0)]})
print(json.dumps(res, indent=1))
