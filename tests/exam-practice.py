"""已导入本机题库时检查知识点、原题、自评和专项练习。"""
from playwright.sync_api import expect, sync_playwright
from browser import BASE_URL, check_width


def verify(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 860},
                            is_mobile=width < 650, has_touch=width < 650)
    page.set_default_timeout(16000)
    main = page.locator("main")
    dialog = page.get_by_role("dialog", name="真题与详解", exact=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.goto(BASE_URL + "/course", wait_until="networkidle")
    expect(main.locator(".lesson-line")).to_have_count(64)
    main.get_by_role("searchbox", name="查找知识点").fill("压杆稳定")
    main.get_by_role("link", name="稳定安全系数与结构许可外载").click()
    expect(main).to_contain_text("讲义第 55 页")
    main.get_by_role("button", name="真题自练").click()
    expect(dialog).to_contain_text("计算题 · 七")
    expect(dialog.locator("img").first).to_be_visible()
    expect(dialog.get_by_text("解题思路")).to_have_count(0)
    dialog.get_by_role("textbox").fill("临时思路不保存")
    dialog.get_by_role("button", name="查看参考解答").click()
    expect(dialog).to_contain_text("解题思路")
    expect(dialog).to_contain_text("§11.5")
    expect(dialog.locator(".katex-error")).to_have_count(0)
    dialog.get_by_role("button", name="再练一次").click()
    assert "临时思路不保存" not in page.evaluate("JSON.stringify(localStorage)")
    dialog.get_by_role("button", name="下一题").click()
    expect(dialog.get_by_role("textbox")).to_have_value("")
    expect(dialog.get_by_text("解题思路")).to_have_count(0)
    dialog.get_by_role("button", name="上一题").click()
    expect(dialog).to_contain_text("本机自评 · 再练一次")
    assert dialog.evaluate("d=>d.scrollWidth<=d.clientWidth+1")
    page.keyboard.press("Escape")
    check_width(page)
    page.goto(BASE_URL + "/practice", wait_until="networkidle")
    main.get_by_role("button", name="历年真题自练").click()
    expect(main).to_contain_text("开始真题自练（292 题）")
    main.get_by_label("自评状态").select_option("再练一次")
    main.get_by_label("章节").select_option("stability")
    expect(main).to_contain_text("开始真题自练（1 题）")
    main.get_by_role("button", name="开始真题自练").click()
    expect(dialog).to_contain_text("计算题 · 七")
    page.keyboard.press("Escape")
    page.goto(BASE_URL + "/analysis?paper=swust-819-2022", wait_until="networkidle")
    main.get_by_role("button", name="计算 六 ↗").click()
    dialog.get_by_role("button", name="查看参考解答").click()
    expect(dialog.get_by_role("img", name="解答配图")).to_be_attached()
    assert dialog.evaluate("d=>Array.from(d.querySelectorAll('img')).every(i=>i.naturalWidth>0)")
    page.keyboard.press("Escape")
    expect(page.get_by_role("dialog", name="年度考点明细")).to_be_visible()
    page.keyboard.press("Escape")
    page.goto(BASE_URL + "/papers", wait_until="networkidle")
    main.get_by_label("包含题型").select_option("选择")
    main.get_by_role("button", name="练习选择题与查答案").first.click()
    dialog.get_by_role("group", name="选择作答").get_by_role("button").first.click()
    dialog.get_by_role("button", name="查看参考解答").click()
    expect(dialog).to_contain_text("选项辨析")
    page.keyboard.press("Escape")
    page.goto(BASE_URL + "/topics/fillet-weld", wait_until="networkidle")
    expect(main).to_contain_text("暂未找到直接对应的真题")
    main.get_by_role("button", name="开始练习").click()
    main.get_by_role("button", name="提交并查看解析").click()
    expect(main.get_by_role("heading", name="答案解析")).to_be_visible()
    expect(main.locator(".katex-error")).to_have_count(0)
    check_width(page)
    assert not errors, errors
    page.close()
    print(width, "知识点、真题练习与解答、自评筛选、复习和原创题通过", flush=True)


if __name__ == "__main__":
    expect.set_options(timeout=16000)
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        try:
            for width in (390, 820, 1440):
                verify(browser, width)
        finally:
            browser.close()
