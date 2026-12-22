"""Render deterministic 30 fps browser frames with Chromium and FFmpeg."""

import os
import subprocess as sp
import base64
import wave
import sys
from pathlib import Path
from multiprocessing import Pool
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path("dist")
TMP = Path("runs/motion")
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
                [1.3, 3.9, 5.5, 7.35, 8.1, 9.28, 11.8, 14.9, 17.7, 20.8, 23.15, 26, 28.35, 32.3, 35.1, 36.55, 39.55, 42.22, 44.4]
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


def soundtrack():
    """Export the exact stereo samples heard during in-browser playback."""
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(executable_path=os.environ.get("IVY_BROWSER"))
        page=browser.new_page()
        page.add_script_tag(path=str(ROOT/"web/sound.js"))
        with wave.open(str(TMP/"effects.wav"),"wb") as wav:
            wav.setparams((2,2,48000,0,"NONE","not compressed"))
            for sec in range(45):
                wav.writeframesraw(base64.b64decode(page.evaluate("n=>ivySound.pcm(n)",sec)))
        browser.close()
    sp.run(["ffmpeg","-v","error","-y","-i",str(TMP/"video.mp4"),
            "-i",str(TMP/"effects.wav"),"-map","0:v:0","-map","1:a:0",
            "-c:v","copy","-c:a","aac","-b:a","224k","-movflags","+faststart",
            "-t","45",str(OUT/"Ivy-45s.mp4")],check=True)


if __name__ == "__main__":
    if "sound" in sys.argv:
        soundtrack()
    elif "proof" in sys.argv:
        render(-1)
    else:
        with Pool(int(os.environ.get("IVY_WORKERS", "4"))) as pool:
            pool.map(render, range(9))
        (TMP / "concat.txt").write_text(
            "".join(f"file 'part{i}.mp4'\n" for i in range(9))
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
                "-c",
                "copy",
                "-movflags",
                "+faststart",
                "-an",
                str(TMP / "video.mp4"),
            ],
            check=True,
        )
        soundtrack()
