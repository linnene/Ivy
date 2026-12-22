"""Bundle and exercise the actual UI with no networking."""

from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
web = root / "web"
out = Path("dist")
out.mkdir(exist_ok=True)
html = (
    (web / "index.html")
    .read_text()
    .replace(
        '<link rel="stylesheet" href="style.css">',
        "<style>" + (web / "style.css").read_text() + "</style>",
    )
)
html = html.replace(
    '<link rel="stylesheet" href="sources.css">',
    "<style>" + (web / "sources.css").read_text() + "</style>",
)
for name in ["sources", "film", "main", "desk"]:
    html = html.replace(
        f'<script src="{name}.js"></script>',
        "<script>" + (web / f"{name}.js").read_text() + "</script>",
    )
file = out / "Ivy.html"
file.write_text(html)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("IVY_BROWSER"))
    page = browser.new_page(viewport={"width": 1400, "height": 920})
    page.set_default_timeout(3000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(file.resolve().as_uri())

    def click(key):
        page.locator('[data-action="' + key + '"]').first.click()

    def shot(name):
        page.screenshot(path=str(out / (name + ".jpg")), type="jpeg", quality=93)

    shot("preview")
    click("detail0")
    assert "20:00" in page.inner_text("dialog")
    click("ride45")
    assert "20:15" in page.inner_text("dialog")
    click("draftReply")
    assert "20:15" in page.input_value("#draft")
    click("close")
    click("Sources")
    click("src6")
    click("Today")
    assert "Reply to Mia" not in page.inner_text("main")
    assert "20:15" not in page.inner_text("main")
    click("Calendar")
    assert "Indoor climbing" not in page.inner_text("main")
    click("reset")
    click("detail1")
    click("undo1")
    assert "Undone" in page.inner_text("main")
    click("reset")
    click("Review")
    click("detail4")
    page.fill("#draft", "See you there!")
    click("approve4")
    assert "Draft saved" in page.inner_text("main")
    click("detail3")
    shot("approval")
    click("reject3")
    click("Sources")
    shot("sources")
    click("src0")
    click("Today")
    assert "Mia" not in page.inner_text("main")
    click("Calendar")
    click("Reminders")
    click("reset")
    click("film")
    page.click("#toggle")
    for second, selector in [
        (6.68, ".mail-ui"),
        (11.95, ".qq-ui"),
        (15.73, ".wx-ui"),
        (21.8, ".peak"),
        (25.3, ".ivy-head"),
        (34.6, ".wx-ui"),
        (44.7, ".menu"),
    ]:
        page.evaluate("t=>paint(t)", second)
        assert page.locator(selector).count() == 1
        assert page.locator(".source-window .glass").count() == 0
        assert page.locator("#sound,audio").count() == 0
    for t, phrase in [
        (21.8, "18:30 – 19:30"),
        (25.3, "重叠 30 分钟"),
        (28.7, "建议 20:00"),
        (34.7, "八点见可以吗"),
        (44, "Ivy keeps up."),
    ]:
        page.evaluate("t=>paint(t)", t)
        assert phrase in page.inner_text("#film"), (t, phrase)
    assert page.evaluate("typeof window.ivySound") == "undefined"
    page.click("#exit")
    assert page.locator("main").is_visible()
    assert not errors, errors
    print("browser demo passed")
    browser.close()
