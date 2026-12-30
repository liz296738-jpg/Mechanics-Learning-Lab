"""跨来源测试。BASE_URL 和 TRANSFER_URL 指向两份本机站点，或同一端口的不同主机名。"""
import json
import os
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright

from browser import BASE_URL, check_width


def other_origin(url):
    if urlparse(url).hostname == "127.0.0.1":
        return url.replace("127.0.0.1", "localhost", 1)
    return url.replace("localhost", "127.0.0.1", 1)


def exercise(browser):
    target = os.getenv("TRANSFER_URL", other_origin(BASE_URL)).rstrip("/")
    origins = {urlparse(url).netloc for url in [BASE_URL, target]}
    assert len(origins) == 2, "请设置不同来源的 BASE_URL 和 TRANSFER_URL"
    context = browser.new_context(viewport={"width": 390, "height": 844}, accept_downloads=True)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    main = page.locator("main")

    def goto(origin, path):
        page.goto(origin + path, wait_until="networkidle")

    def button(name):
        return main.get_by_role("button", name=name, exact=True)

    def snapshot():
        return page.evaluate("""() => ["mechanics:local:v1","mechanics:formulas:v1"]
            .map(key => JSON.parse(localStorage.getItem(key)))""")

    def check_network(request):
        if urlparse(request.url).scheme in {"http", "https"}:
            if request.method not in {"GET", "HEAD"} or urlparse(request.url).netloc not in origins:
                errors.append((request.method, request.resource_type))

    page.on("request", check_network)
    try:
        # 每日一练会根据学习记录轮换。使用课程内固定的错题样本验证迁移。
        goto(BASE_URL, "/topics/normal-force/")
        main.get_by_role("button", name="开始练习").click()
        main.get_by_role("group", name="选择答案").get_by_role("button").first.click()
        button("提交答案").click()
        expect(main.get_by_text("已加入错题本")).to_be_visible()
        button("收藏").click()
        expect(button("已收藏")).to_be_visible()
        goto(BASE_URL, "/formulas/")
        button("查看公式").click()
        button("再复习").click()
        goto(BASE_URL, "/records/")
        original = snapshot()
        assert original[1]["ratings"]
        main.locator("summary").filter(has_text="迁移学习记录").click()
        with page.expect_download() as result:
            button("导出学习记录").click()
        payload = result.value.path().read_bytes()
        assert "imports" not in json.loads(payload)
        # A completed single-question run has no queue to resume on the other device.
        run = original[0]["run"]
        assert len(run["ids"]) == len(run["submitted"]) == 1
        assert json.loads(payload)["run"] is None
        original[0]["run"] = None
        goto(target, "/records/")
        assert snapshot() == [None, None]
        main.locator("summary").filter(has_text="迁移学习记录").click()
        file = main.locator("input[type=file]")
        data = {"name": "progress.json", "mimeType": "application/json", "buffer": payload}
        file.set_input_files({**data, "buffer": b"{}"})
        expect(main).to_contain_text("本机记录未改动")
        assert snapshot() == [None, None]
        file.set_input_files(data)
        expect(button("确认合并")).to_be_visible()
        button("取消").click()
        assert snapshot() == [None, None]
        file.set_input_files(data)
        button("确认合并").click()
        expect(main.locator(".record")).to_have_count(1)
        assert snapshot() == original, (list(original[0]), [k for k in original[0] if snapshot()[0].get(k) != original[0][k]])
        check_width(page)
        page.reload(wait_until="networkidle")
        assert snapshot() == original, (list(original[0]), [k for k in original[0] if snapshot()[0].get(k) != original[0][k]])
        main.locator(".record").first.click()
        expect(main.get_by_role("heading", name="答案解析")).to_be_visible()
        expect(button("已收藏")).to_be_visible()
        assert not errors, errors
        print("跨来源导出、错误文件拒绝、取消、合并、刷新与回看通过")
    finally:
        context.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        chrome = pw.chromium.launch(channel="chrome", headless=True)
        try:
            exercise(chrome)
        finally:
            chrome.close()
