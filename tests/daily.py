"""今日任务、断点续练、每日进度及次日复习。使用隔离的临时浏览器。"""
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from browser import BASE_URL, check_width


def exercise(browser, width, height):
    page = browser.new_page(viewport={"width": width, "height": height},
                            is_mobile=width < 700, has_touch=width < 700, reduced_motion="reduce")
    page.set_default_timeout(16000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    main = page.locator("main")
    task = main.locator(".task-action")
    metric = main.locator(".metric").filter(has_text="必做题进度").locator("p")

    def home():
        page.goto(BASE_URL + "/", wait_until="networkidle")
        expect(main.locator(".tasks")).to_be_visible()
        check_width(page)

    def button(name):
        return main.get_by_role("button", name=name, exact=True)

    def capture(stage):
        if os.getenv("TYPE_SHOTS"):
            page.screenshot(path=Path(os.environ["TYPE_SHOTS"]) / f"{stage}-{width}.png")

    try:
        home()
        tools = main.locator(".study-tools a")
        expect(tools).to_have_count(4)
        for link, title in zip(tools.all(), ["必做题", "公式背诵", "我的收藏", "作答自评"]):
            expect(link).to_contain_text(title)
        expect(task).to_have_text("开始今日任务")
        capture("new")
        topics = []
        for _ in range(2):
            task.click()
            button("标记学完").click()
            expect(button("已学完")).to_be_disabled()
            topics.append(page.url)
            home()
            expect(main.locator(".hero-actions")).to_contain_text("继续学习")
            expect(task).to_have_text("继续今日任务")
        assert len(set(topics)) == 2
        expect(main.locator(".task-total")).to_contain_text("1 / 3")
        task.click()
        for i in range(1, 6):
            expect(main.locator(".run-progress")).to_contain_text(f"第 {i} / 5 题")
            expect(main.locator(".submit")).to_be_visible()
            if main.locator(".option").count():
                main.locator(".option").first.click()
            main.locator(".submit").click()
            expect(main.locator(".solution")).to_be_visible()
            if i == 1:
                home()
                expect(metric).to_have_text("1/ 304")
                task.click()
            elif i < 5:
                main.get_by_role("link", name="下一题").click()
        home()
        expect(metric).to_have_text("5/ 304")
        expect(main.locator(".task-total")).to_contain_text("2 / 3")
        task.click()
        for i in range(10):
            button("查看公式").click()
            button("记住了" if i % 2 else "再复习").click()
        home()
        expect(main.locator(".tasks-done")).to_be_visible()
        expect(main.locator(".task-total")).to_contain_text("3 / 3")
        capture("done")
        page.clock.set_fixed_time(datetime.now(timezone.utc) + timedelta(days=1))
        home()
        expect(main.locator(".task-total")).to_contain_text("0 / 3")
        expect(metric).to_have_text("5/ 304")
        main.locator(".hero-actions a").first.click()
        button("完成今日复习").click()
        expect(button("已学完")).to_be_disabled()
        home()
        expect(main.locator(".task-line b").first).to_have_text("1")
        page.goto(BASE_URL + "/topics/normal-force/", wait_until="networkidle")
        main.get_by_role("button", name="开始练习").click()
        expect(main.locator(".run-progress")).to_be_visible()
        run_url = page.url
        home()
        expect(main.locator(".task-line b").first).to_have_text("2")
        task.click()
        main.get_by_role("link", name="继续上次练习").click()
        expect(page).to_have_url(run_url)
        home()
        task.click()
        button("开始必做题").click()
        expect(main.locator(".run-progress")).to_contain_text("第 1 / 5 题")
        assert page.url != run_url
        assert not errors, errors
        print(f"{width} × {height} 今日任务、续练、翻卡和跨日复习通过", flush=True)
    finally:
        page.close()


if __name__ == "__main__":
    expect.set_options(timeout=16000)
    with sync_playwright() as playwright:
        with playwright.chromium.launch(channel="chrome", headless=True) as chrome:
            exercise(chrome, 390, 844)
            exercise(chrome, 1440, 900)
