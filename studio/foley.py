"""Original short effects keyed to the 85-second film. No audio samples required."""

from pathlib import Path
from score import soundtrack
import subprocess as sp

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

RATE = 48000
END = 85
ROOT = Path(__file__).resolve().parents[1]
OUT = Path("runs/life-cut")
ASSET = ROOT / "assets/Ivy-mix.mp3"


def synthesize():
    rng = np.random.default_rng(4817)
    audio = np.zeros((END * RATE, 2), dtype=np.float32)

    def band(n, lo, hi):
        result = sosfilt(
            butter(2, (lo, hi), btype="bandpass", fs=RATE, output="sos"),
            rng.standard_normal(n),
        )
        return result / np.max(abs(result))

    def layer(at, x, level, left=0, right=None):
        start = int(RATE * at)
        pos = np.linspace(left, left if right is None else right, len(x))
        x = x * np.minimum(1, np.arange(len(x))[::-1] / 250)
        stereo = np.stack(
            [x * np.sqrt((1 - pos) / 2), x * np.sqrt((1 + pos) / 2)], axis=1
        )
        audio[start : start + len(x)] += level * stereo

    def tap(at, pitch=420, level=0.36, pos=0, decay=0.032):
        # A damped wood-and-felt contact: short pitched body, soft broadband edge.
        t = np.arange(int(RATE * decay * 7)) / RATE
        attack = 1 - np.exp(-t / 0.0025)
        angle = 2 * np.pi * pitch * (t + 0.0016 * (1 - np.exp(-t / 0.008)))
        body = np.sin(angle) * np.exp(-t / decay) + 0.3 * np.sin(2.09 * angle) * np.exp(
            -2 * t / decay
        )
        noise = band(len(t), 640, 4300) * np.exp(-t / 0.012)
        layer(at, (0.78 * body + 1.07 * noise) * attack, level, pos)

    def key(at, pos, volume=0.33):
        t = np.arange(3600) / RATE
        fabric = band(len(t), 700, 4100) * np.exp(-t / 0.009)
        body = band(len(t), 190, 810) * np.exp(-t / 0.017)
        layer(at, (1 - np.exp(-t / 0.001)) * (0.62 * fabric + body), volume, pos)

    def glide(at, length=0.45, level=0.25, direction=1, paper=False):
        t = np.arange(round(RATE * length)) / RATE
        p = t / length
        root = band(len(t), 280 if paper else 105, 1300 if paper else 570)
        edge = band(len(t), 1350, 5200)
        air = root * (1 - 0.62 * p) + edge * (0.15 + 0.24 * p)
        env = np.sin(np.pi * p) ** 2 * (
            1 + 0.24 * np.cos(2 * np.pi * t * 19) if paper else 1
        )
        layer(at, air * env, 0.76 * level, -0.42 * direction, 0.42 * direction)

    def flick(at, tone=410, vol=0.35, pos=0):
        tap(at, tone, vol, pos, 0.04)
        tap(at + 0.092, tone * 1.34, vol * 0.63, pos + 0.1, 0.054)

    # Opening, route expansion and schedule changes.
    glide(0.015, 0.42, 0.26)
    flick(0.29, 392, 0.41)
    glide(3.1, 0.59, 0.29)
    glide(4.52, 0.46, 0.25, -1)
    tap(7.34, 450, 0.36, 0.25)
    glide(10.04, 0.37, 0.24, 1, True)
    glide(11.32, 0.6, 0.30, 1)
    tap(12.98, 356, 0.29, 0.28)
    # Note page, attachment, printed receipt and payment merged.
    glide(15.24, 0.44, 0.31, -1, True)
    glide(18.89, 0.45, 0.27)
    key(19.35, 0.27, 0.50)
    glide(23.24, 0.27, 0.32, 1, True)
    glide(24.03, 0.28, 0.27, -1, True)
    glide(25.98, 0.55, 0.27, -1)
    key(26.72, 0, 0.52)
    tap(26.72, 217, 0.28, 0, 0.022)
    # One incoming message, dial movement, then three groceries settling.
    flick(30.87, 478, 0.28, -0.15)
    glide(32.28, 0.48, 0.24)
    key(33.41, 0.25, 0.35)
    glide(35.2, 0.38, 0.28, -1)
    for j, f in enumerate([310, 376, 457]):
        tap(38.01 + 0.64 * j, f, 0.24, 0.18 + j * 0.09, 0.023)
        key(38 + 0.64 * j, 0.15, 0.26)
    # Invitation, booking scan, and collision resolution.
    flick(43.83, 478, 0.29, -0.1)
    glide(45.02, 0.55, 0.25)
    glide(47.42, 0.4, 0.28, -1, True)
    glide(49.04, 0.79, 0.20)
    key(50.81, 0.23, 0.37)
    glide(53.47, 0.46, 0.34)
    tap(54.54, 246, 0.35, -0.1, 0.04)
    glide(56.85, 0.78, 0.33)
    flick(57.85, 350, 0.28, 0.32)
    # Quiet key contacts only while the draft is being composed.
    glide(60.8, 0.37, 0.25, -1)
    for j, d in enumerate(
        [0.04, 0.16, 0.228, 0.37, 0.49, 0.68, 0.765, 0.925, 1.14, 1.265]
    ):
        key(62.27 + d, 0.18 + 0.03 * j, rng.uniform(0.10, 0.185))
    # Confirmation, daily recap, folding tiles and leaf in the menu bar.
    glide(66.57, 0.4, 0.29, 1, True)
    key(68.61, 0.24, 0.42)
    glide(71.6, 0.48, 0.27)
    key(72.98, 0, 0.36)
    glide(75.75, 0.59, 0.34)
    tap(76.12, 279, 0.30, -0.23)
    tap(76.49, 365, 0.245, 0.24)
    glide(79.98, 0.94, 0.37, -1)
    glide(80.79, 0.65, 0.31)
    flick(81.49, 392, 0.36, 0.34)
    tap(82.63, 523, 0.18, 0, 0.065)
    audio *= 0.69 / np.max(np.abs(audio))
    OUT.mkdir(exist_ok=True, parents=True)
    ASSET.parent.mkdir(exist_ok=True, parents=True)
    audio = soundtrack(audio)
    path = OUT / "soundtrack.wav"
    wavfile.write(path, RATE, np.round(audio * 32767).astype(np.int16))
    sp.run(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-i",
            str(path),
            "-codec:a",
            "libmp3lame",
            "-q:a",
            "4",
            str(ASSET),
        ],
        check=True,
    )
    return path


if __name__ == "__main__":
    synthesize()
