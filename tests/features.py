"""考试统计、公式卡与本机作答自评，使用独立浏览器上下文。"""
import re
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright
from browser import BASE_URL, check_width


def verify(browser, width):
    phone = width < 650
    page = browser.new_page(viewport={"width": width, "height": 844},
                            is_mobile=phone, has_touch=phone)
    page.set_default_timeout(18000)
    errors, remote = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda message: errors.append(message.text)
            if message.type == "error" else None)
    page.on("request", lambda r: remote.append(r.url)
            if urlparse(r.url).scheme in ("https", "http")
            and urlparse(r.url).netloc != urlparse(BASE_URL).netloc else None)
    main = page.locator("main")

    def goto(path):
        response = page.goto(BASE_URL + path, wait_until="networkidle", timeout=60000)
        assert response.status == 200
        check_width(page)

    def button(name):
        return main.get_by_role("button", name=name, exact=True)

    def pick(name, value):
        main.get_by_role("combobox", name=name, exact=True).select_option(value)

    def dialog(name):
        return page.get_by_role("dialog", name=name, exact=True)

    def check_report():
        for title in ("题型占比", "历年题型分布", "知识点考查频率"):
            expect(main.get_by_role("heading", name=title, exact=True)).to_have_count(1)

    goto("/")
    page.get_by_role("navigation",name="快捷导航" if phone else "主导航").get_by_role("link",name="考情分析").click()
    expect(main).to_contain_text("2018–2022 年")
    expect(main).to_contain_text("64.7%")
    check_report()
    button("按题数").click()
    expect(main).to_contain_text("31.3%")
    main.get_by_role("button", name=re.compile("^2022 年考点明细")).click()
    annual = dialog("年度考点明细")
    expect(annual.locator("tbody tr")).to_have_count(15)
    expect(annual).to_contain_text("压杆稳定")
    annual.get_by_role("button", name=re.compile("^计算题")).click()
    expect(annual.locator("tbody tr")).to_have_count(5)
    assert annual.evaluate("e => e.scrollWidth <= e.clientWidth + 1")
    annual.get_by_role("button", name="关闭").click()
    calculation = main.get_by_role("button", name=re.compile("^计算题"))
    calculation.click()
    expect(calculation).to_have_attribute("aria-pressed", "true")
    button("近 3 年").click()
    expect(main).to_contain_text("46 道题")
    check_report()
    expect(calculation).to_have_attribute("aria-pressed", "false")
    expect(button("按题数")).to_have_attribute("aria-pressed", "true")
    button("全部年份").click()
    expect(main).to_contain_text("254 道题")
    check_report()
    button("按试卷").click()
    main.get_by_role("searchbox", name="查找主考点").fill("梁变形")
    expect(main.locator("tbody")).to_contain_text("13/14 卷")
    main.get_by_role("checkbox").check()
    expect(main).to_contain_text("236 道题")
    check_report()
    expect(main.get_by_role("searchbox", name="查找主考点")).to_have_value("")
    pick("考试科目", "830")
    expect(main).to_contain_text("38 道题")
    check_report()
    check_width(page)
    pick("考试科目", "819")
    pick("考点题型", "计算")
    button("查看压杆稳定考查明细").click()
    topic = dialog("压杆稳定 · 考查明细")
    expect(topic).to_contain_text("压杆稳定")
    topic.get_by_role("link", name=re.compile("复习相关公式")).click()
    expect(main.get_by_role("searchbox", name="搜索公式")).to_have_value("压杆稳定")
    button("背这张").first.click()
    button("查看公式").click()
    expect(main.locator(".formula .katex-html").first).to_be_visible()
    expect(main).to_contain_text("适用条件")
    check_width(page)
    button("再复习").click()
    page.reload(wait_until="networkidle")
    review = main.get_by_role("checkbox", name="只看待复习")
    review.check()
    expect(main).to_contain_text("两端铰支压杆")
    button("查看公式").click()
    button("记住了").click()
    expect(main).to_contain_text("当前范围没有待复习的公式")
    button("查看全部公式").click()
    button("随机一张").click()
    expect(main.locator(".katex-error")).to_have_count(0)
    goto("/papers")
    pick("主考点", "压杆稳定")
    expect(main).to_contain_text("25 题")
    goto("/analysis/?paper=swust-819-2014a")
    expect(annual.get_by_role("combobox", name="选择试卷")).to_have_value("swust-819-2014a")
    expect(annual).to_contain_text("年份据索引推定")
    annual.get_by_role("combobox", name="选择试卷").select_option("swust-819-2014b")
    expect(annual.locator("tbody tr")).to_have_count(18)
    page.keyboard.press("Escape")
    goto("/grading")
    expect(main.get_by_label("个人 API 密钥")).to_have_count(0)
    pick("选择题目", "")
    main.get_by_label("题干", exact=True).fill("计算水平梁的支座反力。")
    main.get_by_label("我的作答").fill("自评草稿，不写入历史。")
    button("开始自评").click()
    expect(main.get_by_role("heading", name="核对解题过程")).to_be_visible()
    main.get_by_role("checkbox",name=re.compile("题意与已知条件")).check()
    expect(main).to_contain_text("已核对 1 / 4")
    button("重新核对").click()
    expect(main).to_contain_text("已核对 0 / 4")
    expect(main).to_contain_text("自评草稿")
    main.get_by_text("分步评分示范", exact=False).last.click()
    expect(main.get_by_text("9 / 10 分", exact=True)).to_be_visible()
    assert "自评草稿" not in page.evaluate("JSON.stringify(localStorage)")
    goto("/practice")
    pick("题型", "calculation")
    main.get_by_role("button", name=re.compile("开始练习")).click()
    main.locator("textarea").fill("先隔离左段，取拉为正。")
    button("提交并查看解析").click()
    main.get_by_role("link", name=re.compile("作答自评")).click()
    expect(main.get_by_label("我的作答")).to_have_value("先隔离左段，取拉为正。")
    expect(main).to_contain_text("来自学习记录")
    check_width(page)
    assert not errors, errors
    assert not remote, remote
    page.close()
    print(f"{width}px 考情图表与分卷、公式背诵、作答自评、本机数据和外发检查通过", flush=True)


if __name__ == "__main__":
    expect.set_options(timeout=16000)
    with sync_playwright() as p:
        chrome = p.chromium.launch(channel="chrome", headless=True)
        try:
            for width in (1440, 390):
                verify(chrome, width)
        finally:
            chrome.close()
