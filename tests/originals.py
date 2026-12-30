"""Use a private Edge profile with the local preview only. No edits to user data."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from browser import check_width

ROOT = Path(__file__).resolve().parents[1]
FOLDER = ROOT.parent / "力学研习室-原图版" / "materials"
URL = os.environ.get("ORIGINALS_URL", "http://127.0.0.1:4176")
SETS = json.loads((ROOT/"src/modules/content/pilot/selected.json").read_text(encoding="utf8"))
INDEX = {}
for index in ["book","lecture1","lecture2"]:
    INDEX.update(json.loads((FOLDER/(index+".json")).read_text(encoding="utf8")))
TEXT = json.loads((FOLDER/"text.json").read_text(encoding="utf8"))
assert len(INDEX) == 29


def check_images(where, names):
    img = where.locator("img")
    expect(img).to_have_count(len(names))
    for n, path in enumerate(names):
        item = img.nth(n)
        expect(item).to_have_attribute("src","/originals/"+path)
        item.scroll_into_view_if_needed()
        decoded = item.evaluate("""i => Promise.race([
          i.decode().then(() => i.naturalWidth>0 && i.naturalHeight>0),
          new Promise(r => setTimeout(() => r(false), 8000))
        ])""")
        assert decoded,path


def run(browser, width):
    page = browser.new_page(viewport={"width":width, "height":900}, locale="zh-CN",
                            is_mobile=width<650, has_touch=width<650, reduced_motion="reduce")
    errors, requested = [], []
    page.set_default_timeout(12000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: errors.append((r.status,r.url)) if r.status >= 400 else None)
    page.on("request", lambda r: requested.append(r.url) if "/originals/" in r.url else None)
    main = page.locator("main")
    questions = figures = answers = 0
    for group in SETS:
        key=group["id"]
        if key=="base":
            continue
        page.goto(URL+"/practice/?focus="+key,wait_until="domcontentloaded")
        expect(main.locator("li")).to_have_count(5)
        expect(main).to_contain_text("题附原解")
        check_width(page)
        main.get_by_role("button",name="开始整组").click()
        for n, item in enumerate(group["items"],1):
            tag=item["question"]["id"]
            print(width,tag,flush=True)
            orig=INDEX.get(tag)
            expect(main.locator(".run-progress")).to_contain_text(f"{n} / 5")
            expect(main.locator(".original-answer, [data-drawing='解答图']")).to_have_count(0)
            if orig:
                questions+=1
                check_images(main.locator('[data-drawing="练习图"]'),orig["figures"])
                figures+=len(orig["figures"])
                assert not any(tag+"-a" in r for r in requested), ("原解提前加载",tag)
                if tag=="select-statics-04-v2":
                    expect(main.locator(".stem")).to_contain_text("C 为固定铰支座")
                if tag=="select-shaft-02-v2":
                    expect(main.locator(".stem")).to_contain_text("机床花键轴")
                    main.get_by_role("button",name="收藏",exact=True).click()
                    main.get_by_role("button",name="放大查看练习图").click()
                    page.get_by_role("dialog").get_by_role("button",name="关闭大图").click()
                if tag=="select-stress-05-v2":
                    expect(main.locator(".stem")).not_to_contain_text("右图")
            else:
                expect(main.locator("[data-drawing='练习图'] img")).to_have_attribute("src","/mechanics/"+tag+".svg")
            expect(main.locator(".katex-error")).to_have_count(0)
            check_width(page)
            objective=main.locator(".option").count()>0
            if objective:
                main.locator(".option").nth(1).click()
            main.locator(".submit").click()
            expect(main.get_by_role("heading",name="答案解析")).to_be_visible()
            if orig:
                check_images(main.locator(".original-answer"),orig["solutions"])
                answers+=len(orig["solutions"])
                expect(main).not_to_contain_text("易错点")
                if objective:
                    expect(main).to_contain_text("回答正确")
                if "transcript" in TEXT.get(tag,{}):
                    main.locator(".transcript summary").click()
                    expect(main.locator(".transcript .katex").first).to_be_visible()
                if tag=="select-shaft-02-v2":
                    main.get_by_role("button",name="放大查看解答图").last.click()
                    dialog=page.get_by_role("dialog", name="解答图")
                    expect(dialog.locator("output")).to_have_text("200%" if width<650 else "100%")
                    dialog.get_by_role("button",name="放大",exact=True).click()
                    expect(dialog.locator("output")).to_have_text("250%" if width<650 else "150%")
                    page.keyboard.press("Escape")
                    expect(dialog).to_have_count(0)
                    page.reload(wait_until="domcontentloaded")
                    check_images(main.locator(".original-answer"),orig["solutions"])
                    expect(main.get_by_role("button",name="已收藏")).to_be_visible()
            else:
                expect(main).to_contain_text("易错点")
            expect(main.locator(".katex-error")).to_have_count(0)
            check_width(page)
            if not objective:
                main.get_by_role("button",name="自评正确").click()
            main.get_by_role("link", name="下一题" if n<5 else "完成练习").click()
        expect(main.get_by_role("button",name="重练全组")).to_be_visible()
        print(width,key,"5/5",flush=True)
    page.goto(URL+"/favorites/",wait_until="domcontentloaded")
    check_images(main.locator('[data-drawing="练习图"]'),INDEX["select-shaft-02-v2"]["figures"])
    main.get_by_role("button",name="重新练习").click()
    main.locator(".submit").click()
    main.get_by_role("link",name="作答自评").click()
    main.get_by_text("查看参考解析",exact=True).click()
    check_images(main.locator(".original-answer"),INDEX["select-shaft-02-v2"]["solutions"])
    check_width(page)
    assert not errors,errors[:5]
    assert questions==len(INDEX)
    print(width,questions,"questions",figures,"figures",answers,"solutions; favorites, grading, zoom OK",flush=True)
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel="msedge",headless=True)
        try:
            for width in (390,1440):
                run(browser,width)
        finally:
            browser.close()
