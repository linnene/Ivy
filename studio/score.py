"""Original instrumental score for Ivy. Render deterministically at 48 kHz."""

import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

RATE = 48000
BEAT = 60 / 115.2


def score():
    rng = np.random.default_rng(614)
    mix = np.zeros((85 * RATE, 2), dtype=np.float32)

    def add(beat, sample, level, position=0):
        start = int((0.075 + beat * BEAT) * RATE)
        n = min(len(sample), len(mix) - start)
        if n <= 0:
            return
        mix[start : start + n] += (sample[:n] * level)[:, None] * np.sqrt(
            [1 - position, 1 + position]
        )

    def keys(at, note, duration, velocity, pan, voice="ep"):
        f = 440 * 2 ** ((note - 69) / 12)
        t = np.arange(int((duration * BEAT + 0.62) * RATE)) / RATE
        phase = 2 * np.pi * f * t
        if voice == "bass":
            x = np.sin(phase) + 0.27 * np.sin(2 * phase) + 0.085 * np.sin(3 * phase)
            atk, decay, tail = 0.012, 1.4, 0.055
        elif voice == "pad":
            x = 0.44 * (np.sin(phase * 0.996) + np.sin(phase * 1.004)) + 0.14 * np.sin(
                phase * 2
            )
            atk, decay, tail = 0.2, 3.4, 0.27
        elif voice == "pluck":
            x = (
                np.sin(phase)
                + 0.35 * np.sin(2.003 * phase) * np.exp(-13 * t)
                + 0.13 * np.sin(3 * phase) * np.exp(-20 * t)
            )
            atk, decay, tail = 0.005, 0.17, 0.08
        else:
            x = (
                np.sin(phase + 0.74 * np.sin(2.001 * phase) * np.exp(-7 * t))
                + 0.21 * np.sin(2.005 * phase)
                + 0.13 * np.sin(0.998 * phase)
            )
            atk, decay, tail = 0.008, 0.87, 0.19
        env = (1 - np.exp(-t / atk)) * np.exp(
            -t / decay - np.maximum(0, t - duration * BEAT) / tail
        )
        env *= np.clip((t[-1] - t) / 0.06, 0, 1)
        add(at, env * x, velocity, pan)

    def noise(length, band):
        t = np.arange(int(length * RATE)) / RATE
        x = sosfilt(
            butter(2, band, btype="bandpass", fs=RATE, output="sos"),
            rng.normal(size=len(t)),
        )
        return t, x / np.std(x)

    # D major, ninths and suspended voicings, with a quieter bridge.
    chords = {
        "D": (38, [54, 57, 61, 64]),
        "A": (37, [52, 57, 59, 64]),
        "B": (35, [54, 57, 62, 66]),
        "G": (31, [55, 59, 62, 69]),
        "E": (40, [55, 59, 62, 66]),
        "S": (33, [52, 57, 62, 66]),
        "F": (42, [57, 61, 64, 69]),
        "H": (43, [54, 59, 62, 69]),
    }
    progression = (
        "DABG"
        + "DABE"
        + "GFES"
        + "DABG"
        + "HFES"
        + "BAGS"
        + "GHES"
        + "DABG"
        + "GFES"
        + "DAGD"
    )
    phrases = [
        [(0, 69, 0.65), (0.78, 73, 0.35), (1.5, 76, 0.75), (2.8, 74, 1)],
        [(0.5, 71, 0.73), (1.52, 69, 0.38), (2, 66, 1.3)],
        [
            (0, 66, 0.45),
            (0.76, 69, 0.4),
            (1.53, 74, 0.96),
            (3, 73, 0.36),
            (3.53, 69, 0.35),
        ],
        [(0, 71, 1.6), (2.5, 69, 0.4), (3, 66, 0.55)],
        [(0.5, 74, 0.46), (1.02, 76, 0.4), (1.54, 78, 1.1), (3, 76, 0.7)],
        [(0, 73, 1.15), (1.5, 69, 0.55), (2.55, 71, 1.05)],
        [(0, 71, 0.74), (1, 74, 0.45), (1.5, 76, 0.6), (2.52, 74, 0.43), (3, 71, 0.44)],
        [(0.08, 69, 1.9), (3.04, 64, 0.55)],
    ]
    for i, c in enumerate(progression):
        b = i * 4
        root, voicing = chords[c]
        light = i < 3 or 22 <= i < 26 or i >= 38
        last = i == 39
        gain = 0.78 if light else 1
        for j, n in enumerate(voicing):
            pos = (j - 1.5) * 0.27
            keys(b + 0.024 * j, n, 3.35 if last else 1.95, 0.105 * gain, pos)
            keys(b, n, 3.6, 0.046 * gain, -pos, "pad")
            if not light and j > 0:
                keys(b + 2.52 + 0.01 * j, n, 0.49, 0.065, pos)
        keys(b, root, 2.2 if light else 1.24, 0.22 * gain, 0, "bass")
        if not light:
            keys(b + 1.55, root + 12, 0.35, 0.092, 0, "bass")
            keys(b + 2.03, root, 0.84, 0.168, 0, "bass")
            for j in [1, 3, 6, 7]:
                keys(
                    b + j / 2 + 0.03,
                    voicing[(i + j) % 4] + 12,
                    0.25,
                    0.041,
                    0.36 if j % 3 else -0.41,
                    "pluck",
                )
        if i in [
            0,
            1,
            2,
            3,
            8,
            9,
            10,
            11,
            16,
            17,
            18,
            19,
            26,
            27,
            28,
            29,
            32,
            33,
            34,
            35,
            36,
            37,
        ]:
            for off, n, length in phrases[
                (i % 4) + (4 if c in "GFEHS" and i % 4 < 3 else 0)
            ]:
                keys(b + off, n, length, 0.11 * gain, -0.11)
        if last:
            keys(b, 74, 2.55, 0.099, 0.12)
        if i < 2 or i >= 39:
            continue
        for offset in [0] if light else [0, 2] + ([3.52] if i % 4 == 2 else []):
            t = np.arange(int(0.35 * RATE)) / RATE
            kick = (
                np.sin(2 * np.pi * (53 * t + 2.25 * (1 - np.exp(-t / 0.026))))
                * (1 - np.exp(-t / 0.002))
                * np.exp(-t / 0.076)
            )
            add(b + offset, kick, 0.37 * gain)
        if light:
            continue
        for j in [1.025, 3.022]:
            t, air = noise(0.22, [980, 6100])
            snap = air * np.exp(-t / 0.038) * 0.48 + np.sin(
                2 * np.pi * 195 * t
            ) * np.exp(-t / 0.045)
            add(b + j, snap * (1 - np.exp(-t / 0.0015)), 0.115, -0.11)
        for j in range(8):
            t, h = noise(0.155, [6200, 11900])
            add(
                b + j * 0.5 + 0.022 * (j % 2),
                h * np.exp(-t / (0.03 if j == 7 else 0.017)) * (1 - np.exp(-t / 0.001)),
                (0.017 if j % 2 else 0.007) * rng.uniform(0.72, 1),
                0.3,
            )
    for channel in range(2):
        t, r = noise(0.67, [350, 4100])
        r[:930] = 0
        r *= np.exp(-t / 0.135)
        wet = fftconvolve(mix[:, channel], r / np.linalg.norm(r))[: len(mix)]
        mix[:, channel] += 0.087 * wet
    mix[-2 * RATE :] *= np.linspace(1, 0, 2 * RATE)[:, None] ** 1.4
    return mix * (0.083 / np.sqrt((mix**2).mean()))


def soundtrack(effects):
    music = score()
    return 0.86 * np.tanh((music + 0.43 * effects) * 1.3)
