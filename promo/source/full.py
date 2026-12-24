"""Render all 900 frames in 30 pieces over 6 processes, then join picture and sound."""
import os, subprocess, sys, time
from multiprocessing import Pool
import imageio_ffmpeg
FF = imageio_ffmpeg.get_ffmpeg_exe(); STEP = 15
def piece(a):
    import film, render
    out = f'seg/{a:04d}.mkv'
    if os.path.exists(out): return a
    f = render.Frame(); p = subprocess.Popen([FF, '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1920x1080', '-r', '60', '-i', '-', '-c:v', 'libx264rgb', '-preset', 'ultrafast', '-qp', '0', '-threads', '1', out + '.tmp.mkv'], stdin=subprocess.PIPE)
    for i in range(a, a + STEP):
        bt = i / 60 / film.BEAT; p.stdin.write(f.render(i, 28 if 24.98 < bt < 28.45 else 48).tobytes())
    p.stdin.close(); assert p.wait() == 0; os.rename(out + '.tmp.mkv', out); return a
if __name__ == '__main__':
    os.makedirs('seg', exist_ok=True); t = time.time(); todo = list(range(0, 900, STEP)); todo.sort(key=lambda a: -(690 <= a < 810))
    with Pool(6) as p:
        for n, a in enumerate(p.imap_unordered(piece, todo)): print(n + 1, a, round(time.time() - t), flush=True)
    print('done')
