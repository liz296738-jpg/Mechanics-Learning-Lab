"""Make local contact sheets of a preview group for visual review in Chrome."""
import base64
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

target = Path(__file__).resolve().parents[1] / "test-results"
assets = target / "figures"

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", headless=True)
    page = browser.new_page(viewport={"width": 940, "height": 222})
    for group in sys.argv[1:]:
        keys = list(json.loads((assets / (group + ".json")).read_text("utf-8")))
        for i in range(0, len(keys), 10):
            html = """<style>body{margin:0;display:grid;grid-template-columns:1fr 1fr}
article{border:1px solid #ddd;padding:4px;color:#557;font:12px monospace;background:radial-gradient(#cde6e8 1px,transparent 1px) 0 0 / 20px 20px #f7fafb}
img{width:460px;height:200px;object-fit:contain;display:block}</style>"""
            for key in keys[i:i+10]:
                data = base64.b64encode((assets / (key+".svg")).read_bytes()).decode()
                html += f'<article>{key}<img src="data:image/svg+xml;base64,{data}"></article>'
            page.set_content(html)
            page.screenshot(path=target / f"{group}-{i//10+1}.png", full_page=True)
    browser.close()
