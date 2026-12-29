"""在已启动的网站上运行。每种屏幕使用独立的临时浏览器环境。"""

import os
import re

from playwright.sync_api import Browser, Page, expect, sync_playwright

BASE_URL = os.getenv("BASE_URL", "http://127.0.0.1:3000").rstrip("/")


def check_width(page: Page) -> None:
    overflow = page.evaluate("document.documentElement.scrollWidth - innerWidth")
    assert overflow <= 1, f"{page.url} 横向溢出 {overflow}px"


def exercise(browser: Browser, width: int, height: int) -> None:
    mobile = width == 390
    page = browser.new_page(viewport={"width": width, "height": height},
                            is_mobile=mobile, has_touch=mobile)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    main = page.get_by_role("main")
    nav = page.get_by_role("navigation", name="快捷导航" if mobile else "主导航")

    def button(name):
        return main.get_by_role("button", name=name, exact=True)

    def metric(label):
        return main.locator(".metric").filter(has_text=label).locator("p")

    def answer(option, result):
        expect(button("提交答案")).to_be_disabled()
        main.get_by_role("group", name="选择答案").get_by_role("button", name=option).click()
        check_width(page)
        button("提交答案").click()
        expect(main.get_by_role("heading", name="答案解析")).to_be_visible()
        expect(main.get_by_text(result, exact=True)).to_be_visible()
        check_width(page)

    page.goto(BASE_URL + "/", wait_until="networkidle")
    expect(metric("累计答题")).to_have_text("0次")
    check_width(page)
    main.get_by_role("link", name="课程目录", exact=True).click()
    main.get_by_role("link", name="光滑面的约束反力").click()
    expect(main.locator(".formula .katex-html")).to_be_visible()
    expect(main.locator(".katex-error")).to_have_count(0)
    expect(main.get_by_role("img", name="水平光滑面")).to_be_visible()
    check_width(page)

    main.get_by_role("button", name="开始练习").click()
    if mobile:
        expect(nav).to_be_hidden()
    answer("竖直向上", "回答错误")
    expect(main.locator(".solution")).to_contain_text("参考答案B")
    expect(main.get_by_text("已加入错题本")).to_be_visible()
    button("收藏").click()
    expect(button("已收藏")).to_have_attribute("aria-pressed", "true")
    main.get_by_role("link", name="查看错题本").click()
    expect(page).to_have_url(re.compile(re.escape(BASE_URL) + r"/mistakes/?$"))
    button("重新练习").click()
    answer("垂直斜面向外", "回答正确")
    expect(main.get_by_text("已掌握", exact=True)).to_be_visible()

    main.get_by_role("link", name="完成练习").click()
    records = main.locator('a[href^="/review?id="], a[href^="/review/?id="]')
    expect(records).to_have_count(2)
    page.reload(wait_until="networkidle")
    expect(records).to_have_count(2)
    check_width(page)
    nav.get_by_role("link", name="学习首页").click()
    expect(metric("客观题正确率")).to_have_text("50%")
    expect(metric("待复习错题")).to_have_text("0道")

    nav.get_by_role("link", name="专项练习").click()
    main.get_by_role("combobox", name="题型").select_option("drawing")
    main.get_by_role("button", name="开始练习").click()
    button("提交并查看解析").click()
    expect(main.get_by_text("纸上作答", exact=True)).to_be_visible()
    button("自评错误").click()
    expect(main.locator(".tag").filter(has_text="自评错误")).to_be_visible()
    check_width(page)
    nav.get_by_role("link", name="学习首页").click()
    expect(metric("累计答题")).to_have_text("3次")
    expect(metric("客观题正确率")).to_have_text("50%")
    expect(metric("待复习错题")).to_have_text("1道")
    assert not errors, errors
    page.close()
    print(f"{width} × {height} 学习流程通过")


if __name__ == "__main__":
    expect.set_options(timeout=20_000)
    with sync_playwright() as playwright:
        chrome = playwright.chromium.launch(channel="chrome", headless=True)
        try:
            exercise(chrome, 1440, 900)
            exercise(chrome, 390, 844)
        finally:
            chrome.close()
