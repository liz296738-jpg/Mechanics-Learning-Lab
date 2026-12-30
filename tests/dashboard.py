"""在已启动的网站检查首页双栏与手机布局，服务地址由 BASE_URL 指定。"""

from playwright.sync_api import Browser, expect, sync_playwright

from browser import BASE_URL, check_width


def exercise(browser: Browser, width: int, height: int) -> None:
    mobile = width == 390
    page = browser.new_page(viewport={"width": width, "height": height},
                            is_mobile=mobile, has_touch=mobile, reduced_motion="reduce")
    main = page.get_by_role("main")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def panel(title):
        heading = page.get_by_role("heading", name=title, exact=True)
        return main.locator("section").filter(has=heading)

    chapters = main.locator(".home-plan")
    quiz = panel("每日一练")
    switch = quiz.get_by_role("button", name="换一题")
    submit = quiz.get_by_role("button", name="提交答案")

    def check_layout(stage):
        expect(submit).to_be_visible()
        quiz.evaluate("""async el => {
            await Promise.all([...el.querySelectorAll('img')].map(img => img.decode()));
            await document.fonts.ready;
        }""")
        check_width(page)
        left, right = chapters.bounding_box(), quiz.bounding_box()
        info = f"{width}px {stage} 章节 {left}，每日一练 {right}"
        assert left and right, info
        if mobile:
            assert left["y"] + left["height"] <= right["y"], info
        else:
            assert left["x"] + left["width"] <= right["x"], info
            for edge in ("top", "bottom"):
                a = left["y"] + (left["height"] if edge == "bottom" else 0)
                b = right["y"] + (right["height"] if edge == "bottom" else 0)
                assert abs(a - b) <= 1, f"{edge} 相差 {abs(a - b)}px，{info}"
        button = submit.bounding_box()
        assert button and button["y"] + button["height"] <= right["y"] + right["height"] + 1, info

    try:
        page.goto(BASE_URL + "/", wait_until="networkidle")
        expect(chapters).to_be_visible()
        expect(quiz).to_be_visible()
        expect(main.get_by_role("heading", name="今日学习任务")).to_be_visible()
        expect(main.locator(".study-tools a")).to_have_count(4)
        expect(main.locator(".study-tools")).not_to_contain_text("考情分析")
        quiz.scroll_into_view_if_needed()
        for mode in (["手机"] if mobile else ["展开侧栏", "收起侧栏"]):
            if mode == "收起侧栏":
                nav = page.get_by_role("navigation", name="主导航")
                before = nav.bounding_box()["width"]
                page.get_by_role("button", name="收起或展开侧栏").click()
                assert nav.bounding_box()["width"] < before, "侧栏未收起"
            check_layout(mode)
            for i in range(3):
                previous = quiz.inner_text()
                switch.click()
                expect(quiz).not_to_have_text(previous, use_inner_text=True)
                check_layout(f"{mode} 第 {i + 1} 次换题")
        assert not errors, errors
        print(f"{width} × {height} 首页布局与换题通过", flush=True)
    finally:
        page.close()


if __name__ == "__main__":
    expect.set_options(timeout=20_000)
    with sync_playwright() as playwright:
        chrome = playwright.chromium.launch(channel="chrome", headless=True)
        try:
            for viewport in [(1536, 864), (1280, 800), (390, 844)]:
                exercise(chrome, *viewport)
        finally:
            chrome.close()
