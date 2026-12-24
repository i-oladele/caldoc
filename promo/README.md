# CalDoc film

15 seconds, 1920×1080, 60 fps, 128 BPM. One key from the logo runs through every scene and ends as the last piece of the logo.

`source/film.py` holds the timeline (in beats) and every scene; `sound.py` reads the same timeline, `rt.c` is the ray tracer.

To rebuild, from `source/`:

1. `pip install numpy skia-python imageio-ffmpeg`
2. Copy DM Sans into `fonts/` as `Black.ttf`, `Bold.ttf`, `SemiBold.ttf` and `Medium.ttf` (from `node_modules/@expo-google-fonts/dm-sans`)
3. `clang -O3 -ffast-math -shared -o rt.dylib rt.c`
4. `python sound.py`, `python full.py` (about 10 minutes on an M1), `python thumb.py 36`
5. Join `seg/*.mkv` and `sound.wav` with ffmpeg
