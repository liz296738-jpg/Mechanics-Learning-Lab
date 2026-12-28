"""Build trusted, repository-authored TikZ, never user uploads. No TeX at request time."""
import argparse
import json
import re
import subprocess
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCES = ROOT / "figures"
OUTPUT = ROOT / "public" / "mechanics"
MANIFEST = ROOT / "src" / "modules" / "content" / "lessons" / "diagrams.json"
MARKER = re.compile(r"^% @diagram ([a-z0-9-]+) *\| *([^\n]+)$", re.M)


def split(path):
    text = path.read_text(encoding="utf-8")
    markers = list(MARKER.finditer(text))
    if not markers or text.count("@diagram") != len(markers):
        raise ValueError(f"请检查 {path.name} 的图名标记")
    parts = []
    for i, m in enumerate(markers):
        end = markers[i+1].start() if i+1 < len(markers) else len(text)
        parts.append((m[1], m[2].strip(), text[m.end():end].strip()))
    return text[:markers[0].start()], parts


def run(args, folder):
    process = subprocess.run(args, cwd=folder, capture_output=True, timeout=150,
                             stdin=subprocess.DEVNULL, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
    output = (process.stdout + process.stderr).decode("utf-8", "replace")
    if process.returncode or "Missing character:" in output:
        raise RuntimeError(output[-1900:])
    return output


def strengthen_labels(svg):
    # At phone width, a thin TeX glyph may be less than one CSS pixel wide.
    # Only thicken Cairo's glyphs. Preserve arrowheads, hatching and line weights.
    source = svg.read_text(encoding="utf-8")
    source = re.sub(
        r'(<symbol [^>]*id="glyph[^>]*>\s*<path )style="stroke:none;"',
        r'\1style="stroke:inherit;stroke-width:.25;stroke-linejoin:round;"',
        source,
    )
    source = re.sub(
        r'<g style="fill:(rgb\([^)]+\));(fill-opacity:1;">\s*<use xlink:href="#glyph)',
        r'<g style="stroke:\1;fill:\1;\2',
        source,
    )
    svg.write_text(source, encoding="utf-8", newline="\n")


def compile_file(path, work):
    head, items = split(path)
    tex = (SOURCES / "common.tex").read_text(encoding="utf-8")
    tex += "\n" + head + "\n\\begin{document}\n"
    for key, _, drawing in items:
        tex += "\\typeout{Drawing " + key + "}\n\\begin{tikzpicture}\n"
        tex += drawing + "\n\\end{tikzpicture}\n"
    tex += "\\end{document}\n"
    (work / "pictures.tex").write_text(tex, encoding="utf8")
    run(["xelatex", "-no-shell-escape", "-halt-on-error", "-interaction=nonstopmode", "pictures.tex"], work)
    pdf = work / "pictures.pdf"
    pages = run(["pdfinfo", pdf.name], work)
    if int(re.search(r"Pages:\s+(\d+)", pages)[1]) != len(items):
        raise ValueError(path.name + " 页数与图数不一致")
    meta = {}
    for i, (key, alt, _) in enumerate(items, 1):
        if key in meta:
            raise ValueError("重复图名 " + key)
        svg = work / (key + ".svg")
        run(["pdftocairo", "-svg", "-f", str(i), "-l", str(i), pdf.name, svg.name], work)
        strengthen_labels(svg)
        root = ET.parse(svg).getroot()
        box = list(map(float, root.attrib["viewBox"].split()))
        if not 20 < box[2] < 650 or not 20 < box[3] < 550:
            raise ValueError(f"{key}: {box}")
        for node in root.iter():
            if node.tag.rsplit("}",1)[-1] not in {"svg","defs","g","symbol","path","use","clipPath","rect"}:
                raise ValueError(f"{key}: {node.tag}")
            for attr, val in node.attrib.items():
                if (attr.endswith("href") and not val.startswith("#")) or attr.startswith("on"):
                    raise ValueError(f"{key}: 不支持外部资源或事件")
        meta[key] = {"alt": alt, "width": round(box[2]), "height": round(box[3])}
    return meta


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("groups", nargs="*", help="只预览指定分组，输出到 test-results/figures")
    args = parser.parse_args()
    sources = {p.stem: p for p in sorted(SOURCES.glob("*.tex")) if p.stem != "common"}
    output = ROOT / "test-results" / "figures" if args.groups else OUTPUT
    output.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory(prefix="tikz-") as tmp:
        work = Path(tmp)
        meta = {}
        for group in args.groups or sources:
            result = compile_file(sources[group], work)
            if result.keys() & meta.keys():
                raise ValueError("重复图名 " + group)
            meta.update(result)
            print(group, len(result), flush=True)
        if not args.groups:
            for page in range(3,67):
                for kind in ("example", "drill", "concept"):
                    if kind == "concept" and page in (7,18,23,29,51,52,59,63):
                        continue
                    name = f"{page:02}-{kind}"
                    if name not in meta:
                        raise ValueError("缺少图 " + name)
        for key in meta:
            (output / (key + ".svg")).write_bytes((work / (key + ".svg")).read_bytes())
        dest = output / ("-".join(args.groups) + ".json") if args.groups else MANIFEST
        dest.write_text(json.dumps(meta, ensure_ascii=False, indent=2, sort_keys=True)+"\n", encoding="utf8")
        print(len(meta), "张 SVG 已检查并生成")


if __name__ == "__main__":
    main()
