"""Check illustrated lessons and the different drawing used in the corresponding exercise."""
import os
from playwright.sync_api import sync_playwright, expect

base = os.environ.get("BASE_URL", "http://127.0.0.1:3000").rstrip("/")

def check(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 900}, is_mobile=width<600, has_touch=width<600)
    page.set_default_timeout(15000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text[:300]) if m.type == "error" else None)
    def visit(slug):
        page.goto(base+"/topics/"+slug, wait_until="networkidle")
        expect(page.locator("article h1 + [data-drawing='概念图'] + .rich")).to_be_visible()
        expect(page.locator("[data-drawing='例题图'] + ol.steps")).to_be_visible()
        page.locator("article img").evaluate_all("imgs=>Promise.all(imgs.map(i=>i.decode()))")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    def click(label):
        page.get_by_role("button", name=label, exact=True).click()

    visit("combined-torsion-strength")
    caption = page.locator("article figcaption")
    expect(caption).to_contain_text("整圈外缘")
    click("查看截面 C 点")
    click("弯扭组合")
    expect(caption).to_contain_text("中性轴")
    click("查看截面 O 点")
    expect(caption).to_contain_text("都为零")
    click("查看截面 B 点")
    expect(caption).to_contain_text("下缘受拉")
    click("拉扭组合")
    expect(caption).to_contain_text("整圈外缘")
    visit("pinned-column-buckling")
    click("二阶屈曲")
    expect(caption).to_contain_text("4 倍")
    click("一阶屈曲")
    expect(caption).to_contain_text("跨中侧移最大")
    visit("deflection-integration")
    click("放大查看例题图")
    dialog = page.get_by_role("dialog", name="例题图")
    expect(dialog.get_by_role("img")).to_have_attribute("src","/mechanics/40-example.svg")
    click("放大")
    expect(dialog.locator("output")).to_have_text("150%")
    assert dialog.locator(".drawing-scroll").evaluate("e=>e.scrollWidth>e.clientWidth")
    page.keyboard.press("Escape")
    expect(dialog).to_have_count(0)
    page.get_by_role("button", name="开始练习").click()
    # Wait until navigation completes. Course cards now also contain exercise images.
    expect(page.locator("main .run-progress")).to_be_visible()
    item = page.locator("[data-drawing='练习图'] img")
    expect(item).to_have_attribute("src","/mechanics/select-beam-02-v2.svg")
    click("放大查看练习图")
    click("关闭大图")
    click("提交并查看解析")
    expect(page.locator(".solution")).to_be_visible()
    expect(item).to_have_attribute("src","/mechanics/select-beam-02-v2.svg")
    assert not errors, errors[:3]
    page.close()
    print("diagrams OK", width, flush=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome")
    for size in [1440,820,390]:
        check(browser,size)
    browser.close()
