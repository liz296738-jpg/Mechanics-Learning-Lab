"""在部署的静态副本验证原卷阅读、手机导航、整卷资源和自练。"""
import json
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright
from browser import BASE_URL, check_width

root = Path(__file__).resolve().parents[1]
volumes = json.loads((root / "src/modules/content/demo/volumes.json").read_text("utf8"))
shots = os.environ.get("PAPER_SHOTS")


def verify(browser, width):
    mobile = width < 650
    page = browser.new_page(viewport={"width": width, "height": 844 if mobile else 940},
                            is_mobile=mobile, has_touch=mobile, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)
    page.on("request", lambda r: errors.append(r.url) if urlsplit(r.url).path.startswith("/api/") else None)

    def capture(name):
        check_width(page)
        if shots:
            page.evaluate("document.fonts.ready")
            page.screenshot(path=str(Path(shots) / f"{name}-{width}.png"))

    main = page.locator("main")
    page.goto(BASE_URL, wait_until="networkidle")
    expect(main.locator('a[href*="/papers/2027"]')).to_have_count(0)
    capture("home")
    if mobile:
        shortcut = page.locator(".mobile-nav a.course-link")
        expect(shortcut).to_be_visible()
        assert shortcut.locator("svg").evaluate("s => getComputedStyle(s).backgroundColor") != "rgba(0, 0, 0, 0)"
        shortcut.click()
        expect(shortcut).to_have_attribute("aria-current", "page")
        capture("course")
        page.get_by_role("button", name="打开导航").click()
    page.get_by_role("navigation", name="主导航").get_by_role("link", name="历年真题").click()
    year = main.get_by_label("年份")
    expect(main.get_by_role("link", name="查看原卷")).to_have_count(16)
    main.get_by_label("考试科目").select_option("819")
    year.select_option("y2022")
    paper = main.get_by_role("link", name="查看原卷")
    expect(paper).to_have_count(1)
    expect(main.get_by_role("link", name="查看逐题考点").locator("svg")).to_have_count(1)
    assert "↗" not in main.inner_text()
    capture("list")
    paper.click()
    expect(main.locator('section[id^="q-"]')).to_have_count(15)
    assert page.url.rstrip("/").endswith("/papers/2022")
    expect(main.locator("#q-1 .katex").first).to_be_visible()
    expect(main.get_by_text("解题思路", exact=True)).to_have_count(0)
    page.locator("#q-1 img").evaluate("img=>img.decode()")
    capture("paper")
    picture = main.locator("#q-1 img")
    before = picture.bounding_box()["width"]
    picture.click()
    assert picture.bounding_box()["width"] > before
    check_width(page)
    picture.click()
    page.reload(wait_until="networkidle")
    main.get_by_role("combobox", name="跳转题号").select_option("q-13")
    item = main.locator("#q-13")
    expect(item).to_be_in_viewport()
    expect(item).to_contain_text("计算题 · 六")
    item.get_by_role("button", name="查看详解").click()
    expect(item.get_by_role("img", name="解答配图")).to_be_attached()
    expect(item).to_contain_text("解题思路")
    expect(item.locator(".katex-error")).to_have_count(0)
    item.get_by_role("button", name="收起详解").click()
    item.get_by_role("button", name="练习本题").click()
    dialog = page.get_by_role("dialog", name="真题与详解")
    expect(dialog).to_contain_text("计算题 · 六")
    expect(dialog.get_by_text("解题思路")).to_have_count(0)
    dialog.get_by_role("button", name="下一题").click()
    expect(dialog).to_contain_text("计算题 · 七")
    dialog.get_by_role("button", name="关闭真题自练").click()
    main.get_by_role("link", name="历年真题", exact=True).click()
    expect(year).to_have_value("y2022")
    expect(paper).to_have_count(1)
    year.select_option("y2014")
    expect(paper).to_have_count(2)
    expect(main).to_contain_text("年份据索引推定")
    if width == 390:
        count = pictures = 0
        for key, volume in volumes.items():
            response = page.goto(BASE_URL + "/papers/" + key + "/", wait_until="load")
            assert response.status == 200, key
            entries = main.locator('section[id^="q-"]')
            expect(entries).to_have_count(volume["total"])
            expect(main.locator(".katex-error")).to_have_count(0)
            check_width(page)
            pictures += main.locator("article img").evaluate_all("""async images => {
              await Promise.all(images.map(i=>{i.loading='eager';return i.decode()})); return images.length
            }""")
            count += entries.count()
        assert (count, pictures) == (292, 194)
        print("16 份原卷直达、292 道题及 194 张题图解码通过", flush=True)
    assert not errors, errors[:4]
    page.close()
    print(width, "首页、选卷、读卷、跳题、详解、练习与返回通过", flush=True)


if __name__ == "__main__":
    expect.set_options(timeout=16000)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge", headless=True)
        try:
            for width in (390, 1440, 320):
                verify(browser, width)
        finally:
            browser.close()
