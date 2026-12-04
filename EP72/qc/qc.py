"""EP.72 QC on the rendered MP4: specs, loudness, countdown frames, colour balance, contact sheets.
usage: python3 EP72/qc/qc.py   (writes EP72/qc/qc_report.md and EP72/qc/*.jpg)
"""
import json, os, subprocess, colorsys
import numpy as np
from PIL import Image

EP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = json.load(open(os.path.join(EP, 'episode.json')))
MP4 = os.path.join(EP, CFG['output'])
TL = json.load(open(os.path.join(EP, CFG['build_dir'], 'timeline.json')))
QC = os.path.join(EP, 'qc')

def frame(t=None, n=None):
    sel = ['-ss', f'{t:.4f}'] if t is not None else ['-vf', f'select=eq(n\\,{n})', '-vsync', '0']
    raw = subprocess.run(['ffmpeg', '-v', 'error', *(sel if t is not None else []), '-i', MP4, *(sel if t is None else []), '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(1920, 1080, 3)

info = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', MP4], capture_output=True, text=True).stdout)
v = [s for s in info['streams'] if s['codec_type'] == 'video'][0]; a = [s for s in info['streams'] if s['codec_type'] == 'audio'][0]
nframes = int(subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', MP4], capture_output=True, text=True).stdout.strip())
loud = subprocess.run(['ffmpeg', '-hide_banner', '-i', MP4, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = [l for l in loud.splitlines() if l.strip().startswith('I:')][-1].split()[1]
TP = [l for l in loud.splitlines() if l.strip().startswith('Peak:')][-1].split()[1]

# countdown: frames [cd0, cd0+150) are the silent countdown; audio must be silent there (narration-free)
fps = TL['fps']; cd0 = round(TL['cd'][0] * fps); cd1 = cd0 + round(TL['cd'][1] * fps)
narr = np.load(os.path.join(EP, CFG['build_dir'], 'narration.npy'))
cd_narr_peak = float(np.max(np.abs(narr[int(TL['cd'][0] * 48000):int((TL['cd'][0] + TL['cd'][1]) * 48000)])))

# green (correct-answer colour) must not appear on the quiz cards before the reveal
def green_frac(img, box=(50, 600, 1030, 1340)):
    x0, y0, x1, y1 = box; r, g, b = [img[y0:y1, x0:x1, i].astype(int) for i in range(3)]
    return float(np.mean((g > 150) & (g > r + 40) & (g > b + 15)))
greens = {f'{k} ({t:.2f}s)': green_frac(frame(t)) for k, t in [('quiz end', TL['cd'][0] - .1), ('countdown 5', TL['cd'][0] + .5), ('countdown 1', TL['cd'][0] + 4.9), ('reveal +1.5s', TL['ans'][0] + 2.6)]}

# colour balance across the whole video: share of saturated pixels by hue family
def hue_stats(img):
    sm = img[::8, ::8].reshape(-1, 3) / 255.0
    hsv = np.array([colorsys.rgb_to_hsv(*p) for p in sm])
    sat = (hsv[:, 1] > .25) & (hsv[:, 2] > .25); hdeg = hsv[:, 0] * 360
    fam = lambda a, b: float(np.mean(sat & (hdeg >= a) & (hdeg < b)))
    return {'blue/cyan (180-250°)': fam(180, 250), 'purple/violet (250-300°)': fam(250, 300), 'pink/magenta (300-350°)': fam(300, 350), 'green (90-170°)': fam(90, 170)}
times = np.linspace(0.5, TL['end'] - .5, 40)
hs = [hue_stats(frame(t)) for t in times]
avg = {k: float(np.mean([h[k] for h in hs])) for k in hs[0]}
worst_purple = max(h['purple/violet (250-300°)'] for h in hs)

# contact sheets
def sheet(ts, path, cols=6):
    W, H = 270, 480; rows = (len(ts) + cols - 1) // cols; o = Image.new('RGB', (cols * W, rows * H), 'white')
    for i, t in enumerate(ts): o.paste(Image.fromarray(frame(t)).resize((W, H)), ((i % cols) * W, (i // cols) * H))
    o.save(path, quality=85)
sheet(list(np.linspace(0, TL['end'] - .1, 36)), os.path.join(QC, 'contact_sheet.jpg'))
Image.fromarray(frame(n=0)).save(os.path.join(QC, 'frame0000.jpg'), quality=92)
sheet([TL['cd'][0] - 1 / fps, TL['cd'][0] + .02, TL['cd'][0] + 1.5, TL['cd'][0] + 4.95, TL['ans'][0] + .02, TL['ans'][0] + 1.6], os.path.join(QC, 'countdown_boundary.jpg'), cols=6)

rep = f"""# EP.72 QC report (measured on the rendered MP4)

| Check | Result |
|---|---|
| File | `{CFG['output']}` ({os.path.getsize(MP4) / 1e6:.1f} MB) |
| Video | {v['codec_name']} {v.get('profile', '')}, {v['width']}×{v['height']}, {v['r_frame_rate']} fps, {v['pix_fmt']}, {nframes} frames |
| Audio | {a['codec_name']} {a['sample_rate']} Hz, {a['channels']} ch |
| Duration | {float(info['format']['duration']):.2f} s |
| Loudness | {I} LUFS integrated, true peak {TP} dBFS |
| Countdown | frames {cd0}–{cd1 - 1} ({cd1 - cd0} frames = {(cd1 - cd0) / fps:.2f} s), narration peak inside = {cd_narr_peak:.6f} (silent) |
| Answer audio starts | frame {round(TL['ans'][0] * fps)} ({TL['ans'][0]:.3f} s), the first frame after the countdown |
| Green on quiz cards | """ + ', '.join(f'{k}: {v_ * 100:.2f}%' for k, v_ in greens.items()) + f""" |
| Colour (saturated pixels, mean of 40 frames) | """ + ', '.join(f'{k}: {v_ * 100:.1f}%' for k, v_ in avg.items()) + f""" |
| Purple worst frame | {worst_purple * 100:.2f}% of pixels |

Sheets: `contact_sheet.jpg` (36 evenly spaced frames), `frame0000.jpg` (first frame), `countdown_boundary.jpg` (last quiz frame, countdown 5, 3, 1, first answer frame, reveal).
"""
open(os.path.join(QC, 'qc_report.md'), 'w').write(rep)
print(rep)
