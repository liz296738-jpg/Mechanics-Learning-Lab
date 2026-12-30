"""针对 python -m http.server 4173 --bind 127.0.0.1 --directory out 的浏览器回归。"""

import os
import re
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import Browser, Page, expect, sync_playwright

from browser import check_width


BASE = os.environ.get("BASE_URL", "http://127.0.0.1:4173").rstrip("/")
ORIGIN = urlsplit(BASE)
MOBILE_UA = (
    "Mozilla/5.0 (Linux; Android 14; Mobile; wv) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36 DingTalk/7.6.0"
)


def visit(page: Page, path: str | None = None) -> None:
    """绕过站内路由，直接访问或刷新。核对目录地址、HTTP 状态及查询参数。"""
    target = BASE + path if path is not None else page.url
    response = page.goto(target) if path is not None else page.reload()
    assert response and response.status == 200, (target, response)
    assert urlsplit(page.url).path.rstrip("/") == urlsplit(target).path.rstrip("/"), page.url
    assert parse_qs(urlsplit(page.url).query) == parse_qs(urlsplit(target).query), page.url
    expect(page.locator("main")).to_be_visible()


def check_topics(page: Page) -> None:
    visit(page, "/course/")
    links = page.locator("main a.lesson-line")
    expect(links).to_have_count(64)
    lessons = links.evaluate_all("""links => links.map(link =>
        [link.pathname, link.querySelector("span").textContent])""")
    assert len({path for path, title in lessons}) == 64
    main = page.locator("main")
    for index, (path, title) in enumerate(lessons, 1):
        assert re.fullmatch(r"/topics/[a-z0-9-]+/", path), path
        for address in (path, None):
            visit(page, address)
            expect(main.locator("article h1")).to_have_text(title)
            expect(main.get_by_role("button", name=re.compile("^开始练习"))).to_be_enabled()
            expect(main.locator("article .formula .katex-html").first).to_be_visible()
            expect(main.locator(".katex-error")).to_have_count(0)
            expect(main.locator('article [data-drawing="概念图"]')).to_have_count(1)
            expect(main.locator('article [data-drawing="例题图"]')).to_have_count(1)
            main.locator("article img").evaluate_all("""async imgs => {
                for (const img of imgs) img.loading = "eager";
                await Promise.all(imgs.map(img => img.decode()));
                await document.fonts.ready;
            }""")
            check_width(page)
        if index % 16 == 0:
            print(f"独立访问并刷新 {index}/{len(lessons)} 个知识点", flush=True)


def learning(page: Page, other_attempt: str | None) -> str:
    main = page.locator("main")

    def button(label):
        return main.get_by_role("button", name=label, exact=True)

    def answer(option, result):
        main.get_by_role("group", name="选择答案").get_by_role("button").nth(option).click()
        button("提交答案").click()
        expect(main.get_by_role("heading", name="答案解析")).to_be_visible()
        url = urlsplit(page.url)
        assert url.path == "/review/" and parse_qs(url.query).get("id"), page.url
        visit(page)
        expect(main.get_by_text(result, exact=True)).to_be_visible()
        expect(main.locator(".solution")).to_contain_text("参考答案")
        check_width(page)
        return page.url.removeprefix(BASE)

    visit(page, "/")
    page.wait_for_load_state("networkidle")
    expect(page.get_by_role("link", name="内容管理")).to_have_count(0)
    main.get_by_role("link", name="课程目录", exact=True).click()
    main.get_by_role("link", name="光滑面的约束反力").click()
    expect(main.locator("article h1")).to_have_text("光滑面的约束反力")
    lesson = page.url.removeprefix(BASE)
    main.get_by_role("button", name=re.compile("^开始练习")).click()
    expect(main.get_by_role("group", name="选择答案")).to_be_visible()
    assert parse_qs(urlsplit(page.url).query).get("run")
    visit(page)
    first = answer(0, "回答错误")
    button("收藏").click()
    expect(button("已收藏")).to_have_attribute("aria-pressed", "true")

    visit(page, "/favorites/")
    expect(button("已收藏")).to_have_attribute("aria-pressed", "true")
    main.get_by_role("link", name="上次解析").click()
    expect(page).to_have_url(BASE + first)
    main.get_by_role("link", name="作答自评").click()
    expect(main).to_contain_text("来自学习记录")
    visit(page)
    main.get_by_role("link", name="返回本题解析").click()
    expect(page).to_have_url(BASE + first)
    main.get_by_role("link", name="查看错题本").click()
    expect(button("重新练习")).to_be_visible()
    visit(page)
    expect(main.get_by_role("link", name="上次解析")).to_have_attribute("href", first)
    button("重新练习").click()
    second = answer(1, "回答正确")
    assert second != first
    expect(main.get_by_text("已掌握", exact=True)).to_be_visible()

    visit(page, "/records/")
    records = main.locator("a.record")
    expect(records).to_have_count(2)
    assert records.evaluate_all("rows => rows.map(a => a.pathname+a.search)") == [second, first]
    records.last.click()
    expect(main.get_by_text("回答错误", exact=True)).to_be_visible()
    visit(page, lesson)
    expect(button("已学完")).to_be_disabled()
    for link in ("/review/", "/review/?id=not-a-record", first + "&id=duplicate", other_attempt):
        if link:
            visit(page, link)
            expect(main).to_contain_text("找不到这次作答")
            expect(main.get_by_role("link", name="学习记录")).to_be_visible()
            expect(main.locator(".solution")).to_have_count(0)
    visit(page, first)
    expect(main.get_by_text("回答错误", exact=True)).to_be_visible()
    return first


def check_tools(page: Page) -> None:
    main = page.locator("main")

    def click(label):
        main.get_by_role("button", name=label, exact=True).click()

    # 测试没有尾斜杠的旧书签，静态文件服务器可重定向到目录。
    visit(page, "/papers")
    expect(main).to_contain_text("304 道原创训练题")
    main.get_by_role("combobox",name="主考点").select_option("压杆稳定")
    expect(main).to_contain_text("25 题")
    visit(page, "/analysis/?paper=swust-819-2014a")
    dialog = page.get_by_role("dialog", name="年度考点明细")
    expect(dialog).to_be_visible()
    visit(page)
    expect(dialog.get_by_role("combobox", name="选择试卷")).to_have_value("swust-819-2014a")
    visit(page, "/analysis/")
    expect(main).to_contain_text("64.7%")
    click("按题数")
    expect(main).to_contain_text("31.3%")
    check_width(page)
    main.get_by_role("searchbox", name="查找主考点").fill("压杆稳定")
    click("查看压杆稳定考查明细")
    page.get_by_role("dialog").get_by_role("link", name="复习相关公式").click()
    expect(main.get_by_role("searchbox", name="搜索公式")).to_have_value("压杆稳定")
    visit(page)
    main.get_by_role("button", name="背这张").first.click()
    click("查看公式")
    expect(main.locator(".formula .katex-html").first).to_be_visible()
    click("再复习")
    visit(page)
    main.get_by_role("checkbox", name="只看待复习").check()
    expect(main).to_contain_text("两端铰支压杆")
    click("查看公式")
    click("记住了")
    expect(main).to_contain_text("当前范围没有待复习的公式")
    visit(page, "/topics/combined-torsion-strength/")
    click("查看截面 C 点")
    click("弯扭组合")
    expect(main.locator("article figcaption")).to_contain_text("中性轴")
    visit(page, "/topics/pinned-column-buckling/")
    click("二阶屈曲")
    expect(main.locator("article figcaption")).to_contain_text("4 倍")
    check_width(page)


def exercise(browser: Browser, other_attempt: str | None = None) -> str:
    phone = other_attempt is not None
    name = "390×844 模拟钉钉 UA" if phone else "1440×900 桌面"
    context = browser.new_context(
        viewport={"width": 390 if phone else 1440, "height": 844 if phone else 900},
        locale="zh-CN", is_mobile=phone, has_touch=phone, service_workers="block",
        user_agent=MOBILE_UA if phone else None,
    )
    errors, assets = [], set()

    def guard(route):
        url = urlsplit(route.request.url)
        if (url.scheme, url.netloc) != (ORIGIN.scheme, ORIGIN.netloc) or url.path.startswith("/api/"):
            errors.append(f"意外请求 {url.netloc}{url.path}")
            route.abort()
        else:
            route.continue_()

    def observe(response):
        path = urlsplit(response.url).path
        if response.status >= 400:
            errors.append(f"HTTP {response.status} {path}")
        if response.status == 200:
            assets.add(path)

    context.route("**/*", guard)
    context.on("response", observe)
    # 页面切换会主动取消尚未完成的预取。
    context.on("requestfailed", lambda req: errors.append(f"{req.failure} {urlsplit(req.url).path}")
               if req.failure != "net::ERR_ABORTED" else None)
    page = context.new_page()
    page.set_default_timeout(20_000)
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("console", lambda msg: errors.append(msg.text[:300]) if msg.type == "error" else None)
    try:
        attempt = learning(page, other_attempt)
        check_tools(page)
        if not phone:
            check_topics(page)
        page.wait_for_load_state("networkidle")
        for suffix in (".css", ".js", ".woff2", ".svg"):
            assert any(path.endswith(suffix) for path in assets), (name, suffix)
        assert not errors, errors[:8]
        print(f"{name} 站内跳转、刷新、答题、公式和模型通过，200 路径去重 {len(assets)} 个", flush=True)
        return attempt
    finally:
        if errors:
            print(name, page.url, errors[:8], flush=True)
        context.close()


if __name__ == "__main__":
    if ORIGIN.hostname not in {"127.0.0.1", "localhost", "::1"} or ORIGIN.scheme != "http":
        raise ValueError("此测试只访问本机静态 HTTP 服务器")
    expect.set_options(timeout=20_000)
    with sync_playwright() as playwright:
        chrome = playwright.chromium.launch(channel="chrome", headless=True)
        try:
            record = exercise(chrome)
            exercise(chrome, record)
        finally:
            chrome.close()
