"""Check that displayed totals match both launchers even after revisiting a lesson."""
from pathlib import Path
import os
import re

from playwright.sync_api import sync_playwright, expect
from browser import BASE_URL, check_width


def check(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 855}, is_mobile=width < 650,
                            has_touch=width < 650, locale="zh-CN", reduced_motion="reduce")
    page.set_default_timeout(12000)
    main = page.locator("main")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def go(path):
        page.goto(BASE_URL.rstrip("/") + path, wait_until="networkidle")
        check_width(page)
        assert not re.search("重点题型|必作题", page.locator("body").inner_text())

    def capture(label):
        if os.environ.get("TYPE_SHOTS"):
            page.screenshot(path=Path(os.environ["TYPE_SHOTS"])/f"{label}-{width}.png")

    go("/course/")
    expect(main.locator(".lesson-line")).to_have_count(64)
    expect(main).to_contain_text("340 道练习")
    capture("course")
    for lesson, key, extra in [("conventions", 6, 1), ("pinned-column-buckling", 6, 4),
                                ("biaxial-bending", 6, 1), ("fillet-weld", 0, 1)]:
        row = main.locator(f'.lesson-line[href*="/topics/{lesson}"]')
        expect(row).to_contain_text(f"共 {key+extra} 题")
        if key:
            expect(row).to_contain_text(f"必做题 {key} 题")
        else:
            expect(row).not_to_contain_text("必做题")
        expect(row).to_contain_text(f"拓展练习 {extra} 题")
    main.locator('.lesson-line[href*="/topics/conventions"]').click()
    zone = main.locator("#topic-practice")
    expect(zone).to_contain_text("共 7 题")
    expect(zone.get_by_role("region", name="必做题")).to_contain_text("必做题 · 6 题")
    expect(zone.get_by_role("button", name="开始必做题（6 题）")).to_be_visible()
    expect(zone.get_by_role("link", name="筛选本节必做题")).to_be_visible()
    expect(zone).to_contain_text("拓展练习 · 1 题")
    zone.get_by_role("button", name=re.compile("^展开全部")).click()
    expect(zone.locator("[data-pattern]")).to_have_count(6)
    zone.get_by_role("button", name="标记学完").click()
    expect(zone.get_by_role("button", name="已学完")).to_be_disabled()
    go("/course/")
    row = main.locator('.lesson-line[href*="/topics/conventions"]')
    for label in ("已学", "共 7 题", "必做题 6 题", "拓展练习 1 题"):
        expect(row).to_contain_text(label)
    go("/practice/")
    expect(main.get_by_role("button", name="必做题", exact=True)).to_be_visible()
    expect(main.get_by_label("题目来源").locator('option[value="patterns"]')).to_have_text("必做题")
    for source, total in [("patterns",304), ("extra",36), ("focus",30), ("practice",6)]:
        main.get_by_label("题目来源").select_option(source)
        expect(main.get_by_role("button", name="开始练习")).to_contain_text(f"（{total} 题）")
    go("/topics/buckling-safety-factor/")
    expect(main.locator("article")).to_contain_text("不传递弯矩")
    main.get_by_role("button", name="放大查看例题图").click()
    dialog = page.get_by_role("dialog", name="例题图")
    picture = dialog.get_by_role("img")
    expect(picture).to_have_attribute("src", "/mechanics/55-example.svg")
    expect(picture).to_have_attribute("alt", re.compile("B 处铰接.*C 处铰支"))
    picture.evaluate("img=>img.decode()")
    capture("joint")
    page.keyboard.press("Escape")
    go("/papers/")
    expect(page).to_have_title("必做题 · 力学研习室")
    expect(main.get_by_role("heading", name="必做题", exact=True)).to_be_visible()
    main.locator('summary').first.click()
    img = main.locator("details[open] img").first
    img.evaluate("img=>img.decode()")
    img.scroll_into_view_if_needed()
    capture("paper")
    check_width(page)
    assert not errors, errors
    page.close()
    print(width, "分类、数量、展开、学习记录、专题范围及铰接例题通过", flush=True)


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    for width in [390, 320, 1440]:
        check(browser, width)
    browser.close()
