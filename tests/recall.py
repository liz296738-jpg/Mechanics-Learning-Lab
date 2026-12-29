"""在已启动的网站上回归 2027 年回忆重构卷。可用 BASE_URL 指定服务。"""

import os
import re
from urllib.parse import urljoin, urlsplit

from playwright.sync_api import Browser, Page, expect, sync_playwright

BASE_URL = os.getenv("BASE_URL", "http://127.0.0.1:3000").rstrip("/")
PAPER = "/papers/2027"
PDF = "/recall/2027/819_2027.pdf"
PDF_PAGES = (1, 1, 1, 2, 2, 2, 2, 3, 3, 4, 4, 5)
CHOICES = {4: "A", 5: "B", 6: "C", 7: "B"}
SOLUTIONS = {8: 1, 10: 3, 11: 4}


def check_layout(page: Page, stage: str) -> None:
    expect(page.locator("main .katex-error")).to_have_count(0)
    overflow = page.evaluate(
        "async () => { await document.fonts.ready; return document.documentElement.scrollWidth - innerWidth; }"
    )
    assert overflow <= 1, f"{stage} {page.url} 横向溢出 {overflow}px"


def check_image(page: Page, label: str, path: str) -> None:
    main = page.get_by_role("main")
    opener = main.get_by_role("button", name="放大查看" + label, exact=True)
    image = opener.get_by_role("img")
    image.scroll_into_view_if_needed()
    expect(image).to_be_visible()
    expect(image).to_have_attribute("src", path)
    assert image.evaluate(
        "async img => { await img.decode(); return !!img.alt && img.naturalWidth > 0 && img.naturalHeight > 0; }"
    ), path
    if label == "解答图":
        opener.click()
        dialog = page.get_by_role("dialog", name=label)
        expect(dialog.get_by_role("img")).to_have_attribute("src", path)
        dialog.get_by_role("button", name="放大", exact=True).click()
        expect(dialog.locator("output")).to_have_text("150%")
        check_layout(page, path)
        dialog.get_by_role("button", name="关闭大图").click()
        expect(dialog).to_have_count(0)


def exercise(browser: Browser, width: int, height: int) -> None:
    mobile = width == 390
    context = browser.new_context(viewport={"width": width, "height": height},
                                  is_mobile=mobile, has_touch=mobile, locale="zh-CN")
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    main = page.get_by_role("main")
    progress = main.get_by_role("progressbar", name="已作答比例")
    reviews = main.locator('a[href^="/review?id="], a[href^="/review/?id="]')
    paths = []

    def button(name):
        return main.get_by_role("button", name=name, exact=True)

    def completed():
        expect(page).to_have_url(re.compile(re.escape(BASE_URL + PAPER) + r"/?$"))
        expect(main.get_by_text("12 / 12 题", exact=True)).to_be_visible()
        expect(progress).to_have_attribute("aria-valuenow", "100")
        expect(reviews).to_have_count(12)
        expect(reviews.filter(has_text="答对")).to_have_count(4)
        expect(reviews.filter(has_text="自评正确")).to_have_count(8)
        expect(main.get_by_role("link", name="继续上次练习")).to_have_count(0)
        assert reviews.evaluate_all("links => links.map(a => a.pathname + a.search)") == paths
        check_layout(page, "完成整卷")

    try:
        page.goto(BASE_URL + "/papers", wait_until="networkidle")
        year = main.get_by_role("combobox", name="年份")
        year.select_option("y2027")
        expect(year).to_have_value("y2027")
        expect(main.locator('a[href^="/analysis?paper="]')).to_have_count(0)
        entry = main.locator(f'a[href="{PAPER}"], a[href="{PAPER}/"]')
        expect(entry).to_contain_text("回忆重构卷")
        check_layout(page, "历年真题筛选")
        entry.click()
        expect(page).to_have_url(re.compile(re.escape(BASE_URL + PAPER) + r"/?$"))
        expect(main.get_by_role("heading", name="2027 年 819 工程力学")).to_be_visible()
        expect(main).to_contain_text("非官方原卷")
        expect(button("练习本组")).to_have_count(3)
        expect(main.get_by_text("0 / 12 题", exact=True)).to_be_visible()
        expect(progress).to_have_attribute("aria-valuenow", "0")
        pdf = main.get_by_role("link", name="查看 PDF")
        expect(pdf).to_have_attribute("href", PDF)
        response = context.request.get(urljoin(page.url, pdf.get_attribute("href")))
        assert response.status == 200, f"PDF 返回 {response.status}"
        assert response.headers.get("content-type", "").startswith("application/pdf")
        data = response.body()
        assert data.startswith(b"%PDF-") and b"%%EOF" in data[-1024:], "PDF 文件不完整"
        check_layout(page, "试卷专题")
        button("开始整卷练习").click()

        for number, pdf_page in enumerate(PDF_PAGES, 1):
            part, kind, offset = (("一", "fill", 0) if number <= 3 else
                                  ("二", "choice", 3) if number <= 7 else ("三", "calc", 7))
            position = number - offset
            label = f"{part}·{position}"
            expect(main.locator(".run-progress strong")).to_have_text(f"第 {number} / 12 题")
            heading_link = main.locator(f'a[href="{PAPER}"], a[href="{PAPER}/"]').filter(has_text="回忆重构卷")
            expect(heading_link).to_contain_text(label)
            expect(main.locator('[data-drawing="解答图"]')).to_have_count(0)
            expect(main.locator(".solution")).to_have_count(0)
            ext = "png" if number in (1, 2, 4) or number >= 8 else "svg"
            check_image(page, "练习图", f"/recall/2027/{kind}-{position}.{ext}")
            check_layout(page, f"作答 {label}")

            if number in CHOICES:
                group = main.get_by_role("group", name="选择答案")
                expect(group.get_by_role("button")).to_have_count(4)
                expect(button("提交答案")).to_be_disabled()
                group.get_by_role("button", name=re.compile("^" + CHOICES[number])).click()
                button("提交答案").click()
            else:
                button("提交并查看解析").click()

            expect(main.get_by_role("heading", name="答案解析")).to_be_visible()
            expect(heading_link).to_contain_text(label)
            paths.append(urlsplit(page.url).path + "?" + urlsplit(page.url).query)
            expect(main.locator(".solution")).to_contain_text("参考答案")
            expect(main.locator(".solution .rich")).not_to_be_empty()
            expect(main.locator(".article > .rich")).not_to_be_empty()
            expect(main.get_by_role("link", name="查看题目 PDF")).to_have_attribute(
                "href", f"{PDF}#page={pdf_page}"
            )
            if number in SOLUTIONS:
                check_image(page, "解答图", f"/recall/2027/solution-{SOLUTIONS[number]}.svg")
            if number in CHOICES:
                expect(main.get_by_text("回答正确", exact=True)).to_be_visible()
                expect(main.locator(".review-options .right b")).to_have_text(CHOICES[number])
                expect(button("自评正确")).to_have_count(0)
            else:
                expect(main.get_by_text("纸上作答", exact=True)).to_be_visible()
                expect(main.get_by_text("待自评", exact=True)).to_be_visible()
                button("自评正确").click()
                expect(main.locator(".tag").filter(has_text="自评正确")).to_be_visible()
            check_layout(page, f"解析 {label}")
            next_label = "完成练习" if number == 12 else "下一题"
            main.get_by_role("link", name=next_label, exact=True).click()

        assert len(set(paths)) == 12
        completed()
        page.reload(wait_until="networkidle")
        completed()
        page.goto(BASE_URL + "/records", wait_until="networkidle")
        expect(reviews).to_have_count(12)
        assert reviews.evaluate_all("links => links.map(a => a.pathname + a.search)") == paths[::-1]
        expect(main.locator(".data-list").first).to_contain_text("12 次")
        expect(main.locator(".data-list").first).to_contain_text("100% （4 / 4）")
        expect(reviews.locator(".tag").filter(has_text="自评正确")).to_have_count(8)
        check_layout(page, "学习记录")
        reviews.first.click()
        expect(page).to_have_url(BASE_URL + paths[-1])
        expect(main.locator(".tag").filter(has_text="自评正确")).to_be_visible()
        assert not errors, errors
        print(f"{width} × {height} 回忆重构卷 12 题、解析与进度回读通过", flush=True)
    finally:
        context.close()


if __name__ == "__main__":
    expect.set_options(timeout=20_000)
    with sync_playwright() as playwright:
        chrome = playwright.chromium.launch(channel="chrome", headless=True)
        try:
            exercise(chrome, 1440, 900)
            exercise(chrome, 390, 844)
        finally:
            chrome.close()
