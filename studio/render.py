"""Render deterministic 30 fps browser frames with Chromium and FFmpeg."""

import os
import subprocess as sp
import base64

import sys
from pathlib import Path
from multiprocessing import Pool
from playwright.sync_api import sync_playwright
from foley import synthesize

ROOT = Path(__file__).resolve().parents[1]
OUT = Path("dist")
TMP = Path("runs/life-cut")
TMP.mkdir(parents=True, exist_ok=True)
OUT.mkdir(exist_ok=True)
FPS = 30


def render(segment):
    with sync_playwright() as p:
        b = p.chromium.launch(
            executable_path=os.environ.get("IVY_BROWSER"),
            args=["--disable-dev-shm-usage"],
        )
        page = b.new_page(
            viewport={"width": 1920, "height": 1080}, device_scale_factor=1
        )
        page.on("pageerror", lambda e: print("JS ERROR", e))
        page.goto((ROOT / "web/index.html").as_uri() + "#capture")
        page.evaluate("document.fonts.ready")
        cdp = page.context.new_cdp_session(page)

        def frame(t):
            page.evaluate("t=>paint(t)", t)
            return base64.b64decode(
                cdp.send(
                    "Page.captureScreenshot",
                    {"format": "jpeg", "quality": 94, "optimizeForSpeed": True},
                )["data"]
            )

        if segment < 0:
            for i, t in enumerate(
                [
                    4.2,
                    8.27,
                    13.51,
                    16.22,
                    20.98,
                    25.44,
                    28.33,
                    33.77,
                    41.31,
                    44.2,
                    45.9,
                    47.6,
                    49.65,
                    51.81,
                    58.6,
                    64.6,
                    69.8,
                    74.6,
                    79.2,
                    82.02,
                    84.4,
                ]
            ):
                (TMP / f"proof{i:02}.jpg").write_bytes(frame(t))
            return
        cmd = [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-f",
            "image2pipe",
            "-framerate",
            "30",
            "-vcodec",
            "mjpeg",
            "-i",
            "-",
            "-an",
            "-c:v",
            "libx264",
            "-threads",
            "3",
            "-crf",
            "16",
            "-preset",
            "veryfast",
            "-pix_fmt",
            "yuv420p",
            str(TMP / f"part{segment}.mp4"),
        ]
        proc = sp.Popen(cmd, stdin=sp.PIPE)
        for j in range(150):
            proc.stdin.write(frame(segment * 5 + j / FPS))
        proc.stdin.close()
        assert proc.wait() == 0
        print("Finished", segment, flush=True)
        b.close()


if __name__ == "__main__":
    if "proof" in sys.argv:
        render(-1)
    else:
        effects = synthesize()
        if "mux" not in sys.argv:
            with Pool(int(os.environ.get("IVY_WORKERS", "4"))) as pool:
                pool.map(render, range(17))
        (TMP / "concat.txt").write_text(
            "".join(f"file 'part{i}.mp4'\n" for i in range(17))
        )
        sp.run(
            [
                "ffmpeg",
                "-loglevel",
                "error",
                "-y",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                str(TMP / "concat.txt"),
                "-i",
                str(effects),
                "-map",
                "0:v:0",
                "-map",
                "1:a:0",
                "-c:v",
                "copy",
                "-c:a",
                "aac",
                "-b:a",
                "192k",
                "-movflags",
                "+faststart",
                str(OUT / "Ivy-85s.mp4"),
            ],
            check=True,
        )
