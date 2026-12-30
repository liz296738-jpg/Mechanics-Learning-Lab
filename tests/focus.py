"""专题强化。使用测试浏览器临时存储，覆盖全部 30 题和 33 张原创插图。"""
import json
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright
from browser import BASE_URL, check_width

sets = (("beam", "梁与变形"), ("shaft", "圆轴组合"), ("column", "压杆稳定"), ("statics","平面平衡"), ("axial","轴向变形"), ("stress","应力分析"))
active = json.loads((Path(__file__).resolve().parents[1]/"src/modules/content/pilot/selected.json").read_text(encoding="utf8"))
question_ids = {g["id"]: [i["question"]["id"] for i in g["items"]] for g in active}
shots = os.environ.get("FOCUS_SHOTS")


def run(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 844 if width < 650 else 955},
                            locale="zh-CN", is_mobile=width < 650, has_touch=width < 650,
                            reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)
    page.on("request", lambda r: errors.append(r.url) if urlsplit(r.url).path.startswith("/api/") else None)
    main = page.locator("main")

    def check(name=None):
        expect(main.locator(".katex-error")).to_have_count(0)
        page.evaluate("document.fonts.ready")
        check_width(page)
        if name and shots:
            page.screenshot(path=str(Path(shots) / f"{name}-{width}.png"), full_page=True)

    def mode(label):
        main.get_by_role("button", name=label, exact=True).click()

    page.goto(BASE_URL + "/practice/", wait_until="networkidle")
    main.get_by_label("题目来源").select_option("focus")
    expect(main.get_by_role("button", name="开始练习")).to_contain_text("30 题")
    main.get_by_label("难度").select_option("hard")
    expect(main.get_by_role("button", name="开始练习")).to_contain_text("18 题")
    mode("专题强化")
    nav = main.get_by_role("navigation", name="强化专题")
    expect(nav).to_be_visible()
    figures = 0
    for key, name in sets:
        nav.get_by_role("link", name=name).click()
        expect(main.locator("li")).to_have_count(5)
        check("focus-" + key)
        if width != 390:
            main.locator("li button").first.click()
            expect(main.locator(".run-progress")).to_contain_text("1 / 1")
            expect(main.locator("img").first).to_be_visible()
            check()
            main.locator("a").first.click()
            expect(nav).to_be_visible()
            continue
        main.get_by_role("button", name="开始整组").click()
        for number in range(1, 6):
            tag = question_ids[key][number-1]
            expect(main.locator(".run-progress")).to_contain_text(f"{number} / 5")
            image = main.locator("figure[data-drawing='练习图'] img")
            expect(image).to_have_attribute("src", f"/mechanics/{tag}.svg")
            image.evaluate("img=>img.decode()")
            expect(main.locator("[data-drawing='解答图']")).to_have_count(0)
            expect(main.get_by_text("易错点", exact=True)).to_have_count(0)
            if number == 1:
                mode("收藏")
                mode("放大查看练习图")
                dialog = page.get_by_role("dialog", name="练习图")
                dialog.get_by_role("button", name="放大", exact=True).click()
                expect(dialog).to_contain_text("150%")
                dialog.get_by_role("button", name="关闭大图").click()
            if number == 3:
                page.reload(wait_until="networkidle")
                expect(main.locator(".run-progress")).to_contain_text("3 / 5")
            check(tag if number in (1, 3, 5) else None)
            objective = main.locator(".option").count() > 0
            if objective:
                main.locator(".option").first.click()
            main.locator(".submit").click()
            expect(main.get_by_role("heading", name="答案解析")).to_be_visible()
            expect(main).to_contain_text("易错点")
            expect(main.locator(".solution")).to_contain_text("参考答案")
            if not objective:
                mode("自评错误" if number == 2 else "自评正确")
            solution = main.locator("[data-drawing='解答图'] img")
            if solution.count():
                expect(solution).to_have_attribute("src", f"/mechanics/{tag}-solution.svg")
                solution.evaluate("img=>img.decode()")
                figures += 1
            check(tag+"-review" if solution.count() or number == 7 else None)
            main.get_by_role("link", name="下一题" if number < 5 else "完成练习").click()
        expect(nav.get_by_role("link", name=name)).to_contain_text("已答 5 / 5")
        expect(main.get_by_role("button", name="重练全组")).to_be_visible()
        expect(main.get_by_role("button", name="错题重练")).to_be_visible()
        main.get_by_role("link", name="第 1 题，").click()
        expect(main.get_by_role("button", name="已收藏")).to_be_visible()
        main.get_by_role("link", name="返回专题").click()
        expect(nav).to_be_visible()
        print(key, "5/5 题提交、解析、收藏、刷新、自评、专题回看通过", flush=True)
    if width == 390:
        assert figures == 3
        page.reload(wait_until="networkidle")
        expect(main.get_by_text("已答 5 / 5", exact=True)).to_have_count(6)
        check("focus-done")
        main.get_by_role("button", name="错题重练").click()
        expect(main.locator(".run-progress")).to_be_visible()
        page.goto(BASE_URL + "/topics/combined-torsion-strength/", wait_until="networkidle")
        main.get_by_role("link", name="圆轴拉扭与弯扭组合 · 专题强化").click()
        expect(nav.locator('[aria-current="page"]')).to_contain_text("圆轴组合")
        assert main.locator("li").count() == 5
    assert not errors, errors[:4]
    print(width, "题目筛选、入口、页面布局及返回通过", flush=True)
    page.close()


if __name__ == "__main__":
    expect.set_options(timeout=14000)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge", headless=True)
        try:
            for viewport in (390, 320, 1440):
                run(browser, viewport)
        finally:
            browser.close()
