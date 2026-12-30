"""Check course → shared exercises, filters, attempts and retired public routes."""
from playwright.sync_api import sync_playwright,expect
import re, os
from pathlib import Path
from browser import BASE_URL,check_width

def exercise(browser,width):
    page=browser.new_page(viewport={"width":width,"height":880},is_mobile=width<600,has_touch=width<600,locale="zh-CN",reduced_motion="reduce")
    page.set_default_timeout(9000)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("response",lambda r:errors.append(r.url) if r.status>=400 or "/exam-papers/" in r.url or "/recall/" in r.url else None)
    main=page.locator("main")
    def go(dest):
        page.goto(BASE_URL.rstrip("/") + dest,wait_until="networkidle")
        assert not re.search("回忆重构|查看原卷|真题自练|历年真题",page.locator("body").inner_text())
        check_width(page)
    def screen(tag):
        if os.environ.get("TYPE_SHOTS"):
            page.screenshot(path=str(Path(os.environ['TYPE_SHOTS'])/f'{tag}-{width}.png'))
    def pick(label,v):
        main.get_by_role('combobox',name=label,exact=True).select_option(v)
    go("/papers/")
    expect(main).to_contain_text("304 道原创训练题")
    screen("library")
    pick("练习组","g1")
    expect(main).to_contain_text("18 题")
    main.get_by_role("button",name="重置筛选").click()
    pick("题型","作图")
    expect(main).to_contain_text("24 题")
    main.locator('summary').first.click()
    expect(main.locator("details[open] img").first).to_be_visible()
    main.locator("[data-pattern]").first.click()
    expect(main.locator(".run-progress")).to_contain_text("1 / 1")
    main.locator(".submit").click()
    expect(main.locator("[data-drawing='解答图'] img")).to_be_visible()
    main.get_by_role("button",name="自评正确").click()
    check_width(page)
    go("/topics/combined-torsion-strength/")
    block=main.get_by_role("region",name="必做题")
    expect(block).to_be_visible()
    first=block.locator("[data-pattern]").first
    key=first.get_attribute("data-pattern")
    first.click()
    expect(main.locator(".run-progress")).to_contain_text("1 / 1")
    question=main.locator(".stem").inner_text()
    picture=main.locator("[data-drawing='练习图'] img")
    expect(picture).to_be_visible()
    picture.evaluate("img=>img.decode()")
    screen("practice")
    main.get_by_role("button",name="收藏",exact=True).click()
    if main.locator(".option").count():main.locator(".option").first.click()
    main.locator(".submit").click()
    expect(main).to_contain_text("易错点")
    page.reload(wait_until="networkidle")
    expect(main).to_contain_text("易错点")
    expect(main.locator(".katex-error")).to_have_count(0)
    check_width(page)
    go("/papers/?lesson=combined-torsion-strength")
    expect(main.locator("[data-pattern]").first).to_have_attribute("data-pattern",key)
    pick("练习状态","favorite")
    expect(main.locator("[data-pattern]")).to_have_count(1)
    main.locator("[data-pattern]").first.click()
    expect(main.get_by_role("button",name="已收藏")).to_be_visible()
    assert main.locator(".stem").inner_text()==question
    go("/analysis/")
    main.get_by_role("button",name="查看压杆稳定考查明细").click()
    dialog=page.get_by_role("dialog")
    expect(dialog).to_contain_text("题量")
    dialog.locator('tbody a').first.click()
    expect(main.get_by_role("combobox",name="主考点")).to_have_value("压杆稳定")
    expect(main.locator("[data-pattern]").first).to_be_visible()
    go("/practice/?mode=exams")
    expect(main).to_contain_text("304 道原创训练题")
    screen("filters")
    pick("主考点","圆轴扭转")
    pick("题型","计算")
    main.get_by_role("button",name=re.compile("^开始练习")).first.click()
    expect(main.locator(".run-progress")).to_contain_text("1 / 15")
    check_width(page)
    assert not errors,errors[:5]
    print(width,'课程、总库、跨入口收藏、作图解答、自评、考情与分组训练通过',flush=True)
    page.close()

if __name__=="__main__":
    with sync_playwright() as driver:
        browser=driver.chromium.launch(channel='msedge',headless=True)
        try:
            for w in [390,320,1440]:exercise(browser,w)
        finally:browser.close()
