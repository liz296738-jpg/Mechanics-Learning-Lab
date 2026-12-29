"""本机审核、试卷索引与搜索的端到端检查，使用空白测试浏览器。"""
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
    course_count(117)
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
    course_count(118)
    page.keyboard.press("Control+k")
    page.get_by_role("dialog").get_by_role("searchbox").fill("一个非零力")
    page.get_by_role("dialog").get_by_role("button", name="一个非零力").click()
    expect(page.locator(".stem")).to_contain_text("一个非零力")
    desk()
    summary.click()
    button("撤回试用").click()
    expect(summary).to_contain_text("已撤回")
    course_count(117)
    desk()
    page.locator("summary").filter(has_text="sample-extension").click()
    button("删除草稿").click()
    button("确认删除此草稿").click()
    expect(page.locator("summary").filter(has_text="sample-extension")).to_have_count(0)
    page.goto(BASE_URL + "/papers", wait_until="networkidle")
    expect(page.locator(".papers section")).to_have_count(16)
    page.get_by_role("combobox", name="考试科目").select_option("830")
    expect(page.locator(".papers section")).to_have_count(2)
    page.get_by_role("combobox", name="考试科目").select_option("819")
    page.get_by_role("combobox", name="年份").select_option("y2012")
    page.get_by_role("combobox", name="包含题型").select_option("判断")
    expect(page.locator(".papers section")).to_have_count(2)
    expect(page.locator(".papers")).to_contain_text("判断题 5 道")
    check_width(page)
    page.goto(BASE_URL + "/practice", wait_until="networkidle")
    if button("历年真题自练").count():
        button("历年真题自练").click()
        page.get_by_role("combobox", name="考试年份").select_option("y2012")
        expect(button("开始真题自练（48 题）")).to_be_enabled()
    else:
        expect(page.get_by_role("combobox", name="考试年份")).to_have_count(0)
        expect(page.get_by_role("button", name="开始练习")).to_be_enabled()
    page.evaluate("localStorage.setItem('mechanics:local:v1','damaged')")
    page.reload(wait_until="networkidle")
    expect(page.locator("main").get_by_role("alert")).to_contain_text("已保留原数据")
    assert page.evaluate("localStorage.getItem('mechanics:local:v1')") == "damaged"
    print("导入、复核、搜索、撤回、试卷索引、损坏记录保护通过")


if __name__ == "__main__":
    expect.set_options(timeout=15000)
    with sync_playwright() as p:
        chrome = p.chromium.launch(channel="chrome", headless=True)
        try:
            verify(chrome.new_page(viewport={"width": 1160, "height": 780}))
        finally:
            chrome.close()

