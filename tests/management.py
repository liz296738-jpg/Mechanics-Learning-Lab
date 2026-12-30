"""本机审核、必做题目录与搜索的端到端检查，使用空白测试浏览器。"""
import re
from playwright.sync_api import expect, sync_playwright
from browser import BASE_URL, check_width


def verify(page):
    def button(name):
        return page.get_by_role("button", name=name, exact=True)

    def course_count(count):
        page.goto(BASE_URL + "/course", wait_until="networkidle")
        expect(page.locator("main")).to_contain_text(f"{count} 道练习")

    def desk():
        page.goto(BASE_URL + "/admin", wait_until="networkidle")

    desk()
    area = page.get_by_role("textbox", name="题目 JSON")
    area.fill('{"schemaVersion":1,"questions":[]}')
    button("校验并导入").click()
    expect(page.locator("main").get_by_role("alert")).to_contain_text("导入格式错误")
    button("载入示例").click()
    expect(area).to_have_value(re.compile("sample-force-arm"))
    button("校验并导入").click()
    expect(page.locator("main").get_by_role("status")).to_contain_text("已加入待审核")
    course_count(340)
    desk()
    summary = page.locator("summary").filter(has_text="sample-force-arm")
    summary.click()
    publish = button("通过并在本机试用")
    expect(publish).to_be_disabled()
    button("编辑草稿").click()
    draft = page.get_by_role("textbox", name="编辑单题 JSON")
    draft.fill(draft.input_value().replace("某非零力", "一个非零力"))
    button("校验并保存草稿").click()
    expect(page.locator(".item-title").first).to_contain_text("一个非零力")
    page.get_by_role("checkbox").check()
    publish.click()
    expect(summary).to_contain_text("本机试用中")
    course_count(341)
    page.keyboard.press("Control+k")
    page.get_by_role("dialog").get_by_role("searchbox").fill("一个非零力")
    page.get_by_role("dialog").get_by_role("button", name="一个非零力").click()
    expect(page.locator(".stem")).to_contain_text("一个非零力")
    desk()
    summary.click()
    button("撤回试用").click()
    expect(summary).to_contain_text("已撤回")
    course_count(340)
    desk()
    page.locator("summary").filter(has_text="sample-extension").click()
    button("删除草稿").click()
    button("确认删除此草稿").click()
    expect(page.locator("summary").filter(has_text="sample-extension")).to_have_count(0)
    page.goto(BASE_URL + "/papers", wait_until="networkidle")
    expect(page.locator("main")).to_contain_text("必做题")
    page.get_by_role("combobox",name="练习组").select_option("g1")
    expect(page.locator("[data-pattern]").first).to_be_visible()
    check_width(page)
    page.goto(BASE_URL + "/practice", wait_until="networkidle")
    button("必做题").click()
    expect(page.locator("main")).to_contain_text("304 道原创训练题")
    page.evaluate("localStorage.setItem('mechanics:local:v1','damaged')")
    page.reload(wait_until="networkidle")
    expect(page.locator("main").get_by_role("alert")).to_contain_text("已保留原数据")
    assert page.evaluate("localStorage.getItem('mechanics:local:v1')") == "damaged"
    print("导入、复核、搜索、撤回、必做题目录、损坏记录保护通过")


if __name__ == "__main__":
    expect.set_options(timeout=15000)
    with sync_playwright() as p:
        chrome = p.chromium.launch(channel="chrome", headless=True)
        try:
            verify(chrome.new_page(viewport={"width": 1160, "height": 780}))
        finally:
            chrome.close()
