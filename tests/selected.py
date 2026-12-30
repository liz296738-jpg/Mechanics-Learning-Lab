"""Exercise all six foundation questions and a V0.4.8 history in isolated browsers."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from browser import BASE_URL, check_width

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width":390, "height":844})
    main = page.locator("main")
    expect.set_options(timeout=16000)
    page.goto(BASE_URL+"/practice/",wait_until="networkidle")
    main.get_by_label("题目来源").select_option("practice")
    main.get_by_role("button", name="开始练习").click()
    for i, correct in enumerate(["B", "C", "B", "AC", "B", "C"],1):
        expect(main.locator(".run-progress")).to_contain_text(f"{i} / 6")
        expect(main.locator("figure[data-drawing='练习图'] img")).to_have_attribute("src",f"/mechanics/select-base-{i:02d}.svg")
        for k in correct:
            main.locator(".option").nth(ord(k)-65).click()
        main.locator(".submit").click()
        expect(main.get_by_text("回答正确",exact=True)).to_be_visible()
        expect(main).to_contain_text("易错点")
        expect(main.locator(".katex-error")).to_have_count(0)
        check_width(page)
        if i<6:
            main.get_by_role("link",name="下一题").click()
    print("基础辨析 6 题答题、公式与图件通过")
    snapshot = page.evaluate("JSON.parse(localStorage.getItem('mechanics:local:v1'))")
    old = snapshot["learning"]["attempts"][0]
    old["questionId"]="normal-direction"
    snapshot["learning"].update(attempts=[old], favorites=["normal-direction"])
    snapshot["run"].update(ids=["normal-direction","drill-stress"],submitted=[old["id"]])
    page.evaluate("s=>localStorage.setItem('mechanics:local:v1',JSON.stringify(s))",snapshot)
    page.goto(BASE_URL+"/practice/",wait_until="networkidle")
    expect(main).not_to_contain_text("继续上次练习")
    page.goto(BASE_URL+"/records/",wait_until="networkidle")
    main.locator(".record").click()
    expect(main).to_contain_text("光滑斜面对物块")
    expect(main).to_contain_text("旧版练习")
    expect(main.get_by_role("button",name="重新练习")).to_have_count(0)
    page.goto(BASE_URL+"/favorites/",wait_until="networkidle")
    expect(main).to_contain_text("旧版练习")
    expect(main.get_by_role("button",name="重新练习")).to_have_count(0)
    print("旧队列退役、历史答案与收藏回看通过")
    page.goto(BASE_URL+"/practice/?focus=statics",wait_until="networkidle")
    main.locator("li button").last.click()
    expect(main.locator(".submit")).to_be_visible()
    if os.getenv("TYPE_SHOTS"):
        page.screenshot(path=Path(os.environ["TYPE_SHOTS"])/"sample.png",full_page=True)
        main.locator(".submit").click()
        expect(main.locator(".solution")).to_be_visible()
        page.screenshot(path=Path(os.environ["TYPE_SHOTS"])/"answer.png",full_page=True)
    browser.close()
