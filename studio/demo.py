"""Bundle and exercise the actual UI with no networking."""

from pathlib import Path
import os
import base64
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
html = html.replace(
    '<link rel="stylesheet" href="mac.css">',
    "<style>" + (web / "mac.css").read_text() + "</style>",
)
for name in ["sources", "adapter", "film", "main", "desk", "mac"]:
    html = html.replace(
        f'<script src="{name}.js"></script>',
        "<script>" + (web / f"{name}.js").read_text() + "</script>",
    )
audio = base64.b64encode((root / "assets/Ivy-mix.mp3").read_bytes()).decode()
html = html.replace("../assets/Ivy-mix.mp3", "data:audio/mpeg;base64," + audio)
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

    def desktop(key):
        page.locator(f'[data-m="{key}"]:visible').first.click()

    def dock(name):
        page.locator(f'#dock [data-m="app:{name}"]').click()

    page.wait_for_selector("#mac .toast")
    page.wait_for_timeout(430)
    shot("preview")
    desktop("app:Adapt")

    def lab(key):
        page.locator(f'[data-a="{key}"]').click()

    def expect_lab(phrase):
        page.wait_for_function(
            "v=>document.querySelector('#lab-panel').innerText.includes(v)", arg=phrase
        )

    def attach():
        lab("grant")
        lab("play")

    lab("step")
    expect_lab("等待授权")
    lab("sample0")
    lab("grant")
    assert page.input_value("#lab-target") == "可取衣"
    page.wait_for_function(
        "document.querySelector('#lab-panel').innerText.includes('已触发 1 次')",
        timeout=7500,
    )
    page.wait_for_timeout(460)
    shot("adapter")
    lab("grant")
    lab("step")
    expect_lab("等待授权")
    lab("sample1")
    attach()
    assert page.input_value("#lab-target") == "待取件"
    lab("toggle")
    lab("step")
    lab("step")
    expect_lab("已触发 0 次")
    lab("toggle")
    page.select_option("#sample-app select", label="已签收")
    page.select_option("#sample-app select", label="待取件")
    expect_lab("已触发 1 次")
    page.select_option("#sample-app select", label="待取件")
    expect_lab("已触发 1 次")
    lab("sample2")
    attach()
    for _ in range(3):
        lab("step")
    expect_lab("已触发 1 次")
    lab("sample3")
    page.fill("#lab-name", "Harbor")
    page.fill("#lab-object", "样品 112")
    page.fill("#lab-values", "待处理，处理中，已就绪")
    lab("create")
    attach()
    assert page.input_value("#lab-target") == "已就绪"
    lab("step")
    lab("step")
    expect_lab("已触发 1 次")
    lab("sample3")
    page.fill("#lab-values", "登记，完成，可领取")
    lab("create")
    attach()
    expect_lab("请选择触发条件")
    page.select_option("#lab-target", label="可领取")
    lab("step")
    lab("step")
    expect_lab("已触发 1 次")
    page.locator(".mwin:not(.sleep) [data-m=close]").click()
    print("adapter demo passed")
    grip = page.locator(".grip").first.bounding_box()
    page.mouse.move(grip["x"] + 180, grip["y"] + 15)
    page.mouse.down()
    page.mouse.move(grip["x"] + 210, grip["y"] + 30)
    page.mouse.up()
    assert page.locator(".grip").first.bounding_box()["x"] > grip["x"] + 20
    desktop("app:Calendar")
    desktop("detail:0")
    click("ride45")
    click("close")
    page.click("#hideIvy")
    assert "20:15" in page.inner_text(".toast")
    dock("WeChat")
    desktop("fill")
    assert "20:15" in page.input_value(".mwin:not(.sleep) textarea")
    desktop("save")
    assert "未发送" in page.inner_text(".toast")
    desktop("thread:1")
    desktop("detail:3")
    click("close")
    page.click("#hideIvy")
    dock("Mail")
    desktop("mail:1")
    desktop("mail:0")
    dock("Maps")
    desktop("traffic")
    assert "08:35" in page.inner_text(".toast")
    dock("Notes")
    desktop("work")
    dock("Peak")
    dock("QQ")
    desktop("submit")
    assert "取消" in page.inner_text(".toast")
    page.locator(".mwin:not(.sleep) [data-m=min]").click()
    dock("QQ")
    page.locator(".mwin:not(.sleep) [data-m=zoom]").click()
    page.locator(".mwin:not(.sleep) [data-m=close]").click()
    desktop("menu:Demo")
    desktop("reset")
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_timeout(400)
    shot("mobile")
    page.set_viewport_size({"width": 1400, "height": 920})
    dock("Ivy")
    shot("workspace")
    click("Daybook")
    shot("daybook")
    click("traffic")
    assert "08:35" in page.inner_text("main")
    click("work")
    assert "Preview ready" in page.inner_text("main")
    click("receipt")
    assert "LC-05268" in page.inner_text("dialog")
    click("close")
    click("submit")
    assert "reminder cleared" in page.inner_text("main")
    click("Reminders")
    assert "Photo club" not in page.inner_text("main")
    click("Sources")
    click("src10")
    click("Daybook")
    assert "Submitted" not in page.inner_text("main")
    click("reset")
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
    page.wait_for_function("document.querySelector('#fx').currentTime > .05")
    page.click("#sound")
    assert page.eval_on_selector("#fx", "e=>e.muted")
    page.click("#sound")
    page.click("#toggle")
    assert page.eval_on_selector(
        "#fx", "e=>e.paused && !e.muted && Math.abs(e.duration-85)<.1"
    )
    for second, selector in [
        (8, ".map-ui"),
        (13.68, ".mail-ui"),
        (21, ".notes-ui"),
        (41, ".wx-ui"),
        (69, ".gallery-ui"),
        (33.95, ".qq-ui"),
        (45.73, ".spin-source"),
        (51.80, ".spin-source"),
        (55.30, ".ivy-head"),
        (64.60, ".wx-ui"),
        (84.70, ".menu"),
    ]:
        page.evaluate("t=>paint(t)", second)
        assert page.locator("#film " + selector).count() == 1, (second, selector)
        assert page.locator(".source-window .glass").count() == 0
        assert page.locator("#sound,audio").count() == 2
    for t, phrase in [
        (28, "已合并两条记录"),
        (41, "未下单"),
        (69.4, "取消提醒"),
        (74.6, "查看回执"),
        (48.2, "Trigger"),
        (51.80, "已触发 1 次"),
        (51.80, "提醒取衣"),
        (55.30, "重叠 30 分钟"),
        (58.70, "建议 20:00"),
        (64.70, "八点见可以吗"),
        (84.00, "Ivy keeps up."),
    ]:
        page.evaluate("t=>paint(t)", t)
        assert phrase in page.inner_text("#film"), (t, phrase)
    assert page.eval_on_selector("#fx", "e=>e.paused")
    page.click("#exit")
    assert page.locator("main").is_visible()
    page.click("#hideIvy")
    desktop("film")
    page.wait_for_function("document.querySelector('#fx').currentTime > .05")
    page.click("#exit")
    assert page.locator("#mac").is_visible() and not page.locator("#desk").is_visible()
    assert not errors, errors
    print("browser demo passed")
    browser.close()
