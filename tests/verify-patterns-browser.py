"""Verify each current pattern in an isolated, local static site.

BASE_URL must be a local preview. Example:
python tests/verify-patterns-browser.py --width 390 --out mobile.json
Use --groups 1,2 for a subset. No writes to the user's browser or the project.
"""
import argparse
import asyncio
from collections import Counter
import hashlib
import json
import os
from pathlib import Path
import re
from time import monotonic
from urllib.parse import urlsplit

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "src/modules/content/patterns"
BANK = json.loads((SOURCE / "bank.json").read_text(encoding="utf8"))
DRAWINGS = json.loads((SOURCE / "drawings.json").read_text(encoding="utf8"))
BASE = os.getenv("BASE_URL", "http://127.0.0.1:4173").rstrip("/")


def verify(ok, message):
    if not ok:
        raise AssertionError(message)


def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def normalize(value):
    # Whitespace in prose and Markdown bold markers are presentation details.
    # Leave units, signs, TeX commands, and superscripts intact.
    return re.sub(r"\s+", "", value.replace("**", ""))


# Read the browser's actual rendered formula source, not duplicate plain text
# from KaTeX's two output layers. Compare images seen by the page to local SVGs.
READ = r"""async review => {
  const root = document.querySelector('main .article');
  const query = s => root.querySelector(s);
  const all = s => [...root.querySelectorAll(s)];
  const read = e => {
    if (!e || !e.getClientRects().length) throw Error('Missing rich text');
    const copy = e.cloneNode(true);
    for(const k of copy.querySelectorAll('.katex')) {
      const src = k.querySelector('annotation[encoding="application/x-tex"]');
      if(!src) throw Error('Missing TeX source');
      k.replaceWith("$" + src.textContent + "$");
    }
    return copy.textContent;
  };
  const pictures = {};
  await Promise.all(all('[data-drawing] img').map(async img => {
    img.scrollIntoView({block:'center', behavior:'instant'});
    await img.decode();
    const name = img.closest('[data-drawing]').dataset.drawing;
    const response = await fetch(img.currentSrc, {cache:'force-cache'});
    if(!response.ok) throw Error('Unavailable diagram ' + name);
    const bytes = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
    const hash = [...new Uint8Array(bytes)].map(n=>n.toString(16).padStart(2,'0')).join('');
    const b = img.getBoundingClientRect();
    if (name in pictures || b.width < 1 || b.height < 1 || b.left < -1 || b.right > innerWidth+1 ||
        !img.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})) throw Error('Diagram layout ' + name);
    pictures[name] = [new URL(img.currentSrc).pathname, img.naturalWidth, img.naturalHeight, hash];
  }));
  await document.fonts.ready;
  const state = JSON.parse(localStorage.getItem('mechanics:local:v1'));
  const options = all(review ? '.review-options > div' : '.options .option');
  const formulas = all('.katex');
  const checks = all('.rich, .option, .solution, .stem');
  const clipped = checks.filter(e => e.scrollWidth > e.clientWidth + 2 &&
       !['auto','scroll'].includes(getComputedStyle(e).overflowX));
  return {
    stem: read(query('.stem .rich')),
    options: options.map(e => [e.firstElementChild.textContent,read(e.querySelector('.rich'))]),
    rated: review && all('.review-options > .right b').map(e => e.textContent),
    answer: review && read(query('.solution .rich')),
    explanation: review && read(query('.solution ~ .rich')),
    result: review && query('h2.first-title + .tag')?.textContent,
    formulas: formulas.length,
    formulaErrors: all('.katex-error, .math-inline:not(:has(.katex))').length +
      formulas.filter(k => !k.querySelector('.katex-html') || !k.getClientRects().length).length,
    pictures,
    overflow: document.documentElement.scrollWidth - innerWidth,
    clipped: clipped.map(e=>e.className),
    index: state.run.submitted.length,
    id: review ? state.learning.attempts.at(-1).questionId : state.run.ids[state.run.submitted.length],
    attempt: review && state.learning.attempts.at(-1),
    urlID: new URL(location.href).searchParams.get('id'),
    progress: queryProgress()
  };
  function queryProgress(){return document.querySelector('.run-progress strong')?.textContent;}
}"""


def image(key):
    meta = DRAWINGS[key]
    filename = key + ".svg"
    return ["/mechanics/" + filename, meta["width"], meta["height"],
            digest(ROOT / "public/mechanics" / filename)]


def compare(q, position, count, actual, review):
    key = q["id"]
    verify(actual["id"] == key and actual["index"] == position + int(review), "Run/attempt ID")
    verify(actual["overflow"] <= 1 and not actual["clipped"],
           f'Layout +{actual["overflow"]}px {actual["clipped"]}')
    expected = {"stem": q["stem"]}
    letters = "ABCD"
    verify(len(actual["options"]) == len(q["options"]), "Option count")
    for i, (letter, value) in enumerate(actual["options"]):
        verify(letter == letters[i] and normalize(value) == normalize(q["options"][i]), "Option " + letter)
    if review:
        expected.update(answer="、".join(q["answer"]), explanation=q["explanation"])
        attempt = actual["attempt"]
        verify(actual["urlID"] == attempt["id"], "Attempt link")
        if q["options"]:
            verify(actual["rated"] == q["answer"] and attempt["answer"] == q["answer"],
                   "Correct letter and submission")
            verify(actual["result"] == "回答正确" and attempt["correct"] is True, "Automatic grade")
        else:
            verify(not actual["rated"] and actual["result"] == "待自评" and attempt["correct"] is None
                   and attempt["selfRated"] is None, "Self-rating required")
    else:
        verify(actual["progress"] == f"第 {position+1} / {count} 题", "Displayed order")
    for name, text in expected.items():
        verify(normalize(text) == normalize(actual[name]), f"{name} mismatch: {actual[name]!r}")
    math_count = sum(t.count("$") // 2 for t in [*expected.values(), *q["options"]])
    verify(actual["formulas"] == math_count and not actual["formulaErrors"], f"KaTeX count {math_count}")
    diagrams = {"练习图": image(key)} if key in DRAWINGS else {}
    if review and key + "-solution" in DRAWINGS:
        diagrams["解答图"] = image(key + "-solution")
    verify(actual["pictures"] == diagrams, f"Unexpected diagram {actual['pictures']}")
    return math_count


async def exercise(page, q, position, size):
    await page.locator("main .answer-form .submit").wait_for()
    before = await page.evaluate(READ, False)
    prompt_math = compare(q, position, size, before, False)
    if q["options"]:
        await page.locator(".option").nth(ord(q["answer"][0])-65).click()
    await page.locator("main .submit").click()
    await page.locator("main .solution ~ .rich").wait_for()
    after = await page.evaluate(READ, True)
    formulas = compare(q, position, size, after, True)
    if not q["options"]:
        await page.get_by_role("button", name="自评正确", exact=True).click()
        await page.wait_for_function("""() =>
           document.querySelector('main h2.first-title + .tag')?.textContent === '自评正确'
           && JSON.parse(localStorage.getItem('mechanics:local:v1')).learning.attempts.at(-1).selfRated === true""")
    if position + 1 < size:
        await page.get_by_role("link", name="下一题", exact=True).click()
    else:
        await page.get_by_role("link", name="完成练习", exact=True).click()
    return {"id": q["id"], "group": q["group"], "kind": q["kind"], "grade": "auto" if q["options"] else "self",
            "math": formulas, "images": [v[0] for v in after["pictures"].values()],
            "promptMath": prompt_math, "solutionMath": formulas - prompt_math,
            "answer": q["answer"], "optionCount": len(after["options"]),
            "maxOverflowPx": max(before["overflow"], after["overflow"]),
            "checks": {field: True for field in ("directory", "id", "stem", "options", "answer",
                                                 "explanation", "math", "images", "layout", "attempt", "grade")}}


async def group(browser, width, number, results, gate):
    async with gate:
        rows = [q for q in BANK if q["group"] == number]
        page = await browser.new_page(viewport={"width": width, "height": 860},
                                      is_mobile=width < 600, has_touch=width < 600,
                                      locale="zh-CN", reduced_motion="reduce")
        page.set_default_timeout(15000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("response", lambda r: errors.append(f"{r.status} {r.url}") if r.status >= 400 else None)
        page.on("requestfailed", lambda r: errors.append(r.url) if r.resource_type == "image" else None)
        current = "directory"
        try:
            await page.goto(BASE + "/papers/", wait_until="domcontentloaded")
            await page.locator("[data-pattern]:enabled").first.wait_for()
            await page.get_by_role("combobox", name="练习组", exact=True).select_option("g" + str(number))
            count = len(rows)
            start = page.get_by_role("button", name=f"开始练习（{count} 题）", exact=True)
            await start.wait_for()
            await page.get_by_role("button", name=re.compile("^更多题目")).click()
            await page.locator("[data-pattern]").nth(count-1).wait_for()
            listing = await page.locator("[data-pattern]").evaluate_all("""nodes => nodes.map(n =>
                [n.dataset.pattern,n.querySelector('strong').textContent,n.querySelector('small').textContent])""")
            verify([entry[:2] for entry in listing] == [[q["id"], q["title"]] for q in rows], "Directory")
            for key, _, text in listing:
                verify(f"第 {number:02} 组 · {key[-3:]}" in text, "Number " + key)
            await start.click()
            for i, q in enumerate(rows):
                current = q["id"]
                result = await exercise(page, q, i, count)
                verify(not errors, errors[:3])
                results.append(result)
            print(f"Group {number:02}: {count}/{count}", flush=True)
        except Exception as error:
            raise RuntimeError(f"Group {number:02} {current} {page.url}: {error}") from error
        finally:
            await page.close()


async def main(args):
    parsed = urlsplit(BASE)
    verify(parsed.hostname in {"localhost", "127.0.0.1", "::1"} and parsed.scheme in {"http", "https"},
           "Local preview only")
    verify([q["id"] for q in BANK] == [f"type-{i:03}" for i in range(1,305)], "Incomplete bank")
    verify(set(q["group"] for q in BANK) == set(range(1, 18)), "Incomplete group list")
    verify(len(DRAWINGS) == 314 and sum(k.endswith("-solution") for k in DRAWINGS) == 26, "Diagram inventory")
    groups = sorted({int(n) for n in args.groups.split(",")} if args.groups else {q["group"] for q in BANK})
    verify(set(groups) <= set(range(1,18)) and 1 <= args.jobs <= 6, "Invalid group or concurrency")
    results = []
    start = monotonic()
    gate = asyncio.Semaphore(args.jobs)
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(channel="msedge", headless=True)
        runs = await asyncio.gather(*(group(browser, args.width, g, results, gate) for g in groups),
                                    return_exceptions=True)
        await browser.close()
    problems = [str(err) for err in runs if err]
    wanted = [q["id"] for q in BANK if q["group"] in groups]
    results.sort(key=lambda row: row["id"])
    if [row["id"] for row in results] != wanted:
        problems.append("Incomplete or duplicate results")
    if len(groups) == 17 and sorted(v for row in results for v in row["images"]) != sorted(
            f"/mechanics/{key}.svg" for key in DRAWINGS):
        problems.append("The complete image set was not displayed once per linked question")
    summary = {"width": args.width, "groups": groups, "verified": len(results),
               "seconds": round(monotonic()-start, 1), "types": Counter(r["kind"] for r in results),
               "images": sum(len(r["images"]) for r in results), "math": sum(r["math"] for r in results),
               "errors": problems, "bankSha256": digest(SOURCE / "bank.json")}
    print(json.dumps(summary, ensure_ascii=False))
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(json.dumps({**summary, "rows": results}, ensure_ascii=False, indent=2), encoding="utf8")
    if problems:
        raise SystemExit(1)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path)
    parser.add_argument("--groups", help="Comma-separated practice groups, default all 17")
    parser.add_argument("--width", type=int, default=390)
    parser.add_argument("--jobs", type=int, default=3)
    asyncio.run(main(parser.parse_args()))

