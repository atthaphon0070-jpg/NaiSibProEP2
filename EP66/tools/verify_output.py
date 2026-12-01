"""Verify the exported EP66 MP4 (not the source). usage: python3 EP66/tools/verify_output.py EP66"""
import json, os, subprocess, sys, numpy as np
EP = sys.argv[1]
cfg = json.load(open(os.path.join(EP, 'episode.json'))); OUT = os.path.join(EP, cfg['output'])
tl = json.load(open(os.path.join(EP, 'renders', 'timeline.json'))); sfx = json.load(open(os.path.join(EP, 'renders', 'sfx.json')))
QC = os.path.join(EP, 'qc'); FPS = 30
run = lambda *a: subprocess.run(a, capture_output=True, text=True)
pr = json.loads(run('ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', OUT).stdout)
v = [s for s in pr['streams'] if s['codec_type'] == 'video'][0]; a = [s for s in pr['streams'] if s['codec_type'] == 'audio'][0]
nb = int(run('ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', OUT).stdout.strip())
dec = run('ffmpeg', '-v', 'error', '-i', OUT, '-f', 'null', '-')
def frame(n, w=270, h=480):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', OUT, '-vf', f'select=eq(n\\,{n}),scale={w}:{h}', '-vsync', '0', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(h, w, 3).astype(int)
def green_px(f):   # strongly green pixels (#22C55E family): G dominant
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    return int(((g > 150) & (g - r > 60) & (g - b > 40)).sum())
# first frame, contact sheet
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', OUT, '-vf', 'select=eq(n\\,0)', '-vsync', '0', '-frames:v', '1', os.path.join(QC, 'first_frame.png')])
times = [0.5, 9.5, 17, 24, 27, 33, 37, 45, 50, 57, 66, 77, 86, 96, 104, 113, 122, 132, 150, 158, 163, 167.6, 172, 179, 186, 191, 205, 212, 221, 233]
sel = '+'.join(f'eq(n\\,{round(t * FPS)})' for t in times)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', OUT, '-vf', f"select='{sel}',scale=270:480,drawtext=text='%{{pts\\:hms}}':x=8:y=8:fontsize=20:fontcolor=white:box=1:boxcolor=0x26364F@0.7,tile=6x5:padding=6:color=white", '-vsync', '0', '-frames:v', '1', os.path.join(QC, 'contact_sheet.png')])
# early-reveal pixel scan: every 5th frame of quiz + countdown, until the reveal frame
cd0, cd1 = tl['cd'][0], tl['cd'][0] + tl['cd'][1]; REV = sfx['marks']['reveal']
qf0, revf = round(tl['quiz'][0] * FPS), round(REV * FPS)
def frames(ns, w=270, h=480):   # one decode pass for many frames
    sel = '+'.join(f'eq(n\\,{n})' for n in ns)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', OUT, '-vf', f"select='{sel}',scale={w}:{h}", '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3).astype(int)
ens = list(range(qf0, revf, 3)); ans_ = [revf + 6, revf + 15, revf + 30]
fr = frames(ens + ans_)
early = [(n, green_px(f)) for n, f in zip(ens, fr[:len(ens)])]
after = [(n, green_px(f)) for n, f in zip(ans_, fr[len(ens):])]
# countdown audio silence (narration track already proven zero; check the final mix for speech-band energy)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', OUT, '-ss', str(cd0), '-t', '5', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
x = np.frombuffer(raw, np.float32)
rep = {
 'file': OUT, 'size_bytes': os.path.getsize(OUT), 'container': pr['format']['format_name'], 'duration_s': float(pr['format']['duration']),
 'video': {'codec': v['codec_name'], 'profile': v.get('profile'), 'pix_fmt': v['pix_fmt'], 'width': v['width'], 'height': v['height'], 'r_frame_rate': v['r_frame_rate'], 'avg_frame_rate': v['avg_frame_rate'], 'frames_decoded': nb, 'expected_frames': int(np.ceil(tl['end'] * FPS))},
 'audio': {'codec': a['codec_name'], 'sample_rate': a['sample_rate'], 'channels': a['channels'], 'duration_s': float(a['duration'])},
 'full_decode_errors': dec.stderr.strip()[:500],
 'countdown': {'start_s': cd0, 'end_s': cd1, 'start_frame': cd0 * FPS, 'end_frame_exclusive': cd1 * FPS, 'frames': round((cd1 - cd0) * FPS),
               'final_mix_peak_during_countdown': float(np.abs(x).max()), 'final_mix_rms_during_countdown': float(np.sqrt((x ** 2).mean())),
               'tick_sfx_times': [e['t'] for e in sfx['events'] if e['type'] in ('tick', 'tick2')]},
 'answer_audio_start_s': tl['ans'][0], 'reveal_time_s': REV, 'reveal_frame': revf,
 'early_reveal_scan': {'frames_scanned': len(early), 'max_green_pixels_before_reveal': max(c for _, c in early), 'green_pixels_after_reveal': after},
}
json.dump(rep, open(os.path.join(QC, 'output_verification.json'), 'w'), indent=1)
print(json.dumps(rep, indent=1))
