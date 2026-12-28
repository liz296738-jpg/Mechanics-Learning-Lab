"""校验逐题详解包，更新脱敏统计索引，或单独生成本机只读预览。"""
import argparse
import base64
import csv
import hashlib
import io
import json
import os
import re
import tempfile
from collections import Counter, defaultdict
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "src/modules/analysis/items.json"
VOLUMES = ROOT / "src/modules/content/demo/volumes.json"
STORE = Path.home() / ".mechanics-platform" / "exams"
GROUPS = Path(__file__).with_name("topic_groups.json")


def require(ok, message):
    if not ok:
        raise ValueError(message)


def packed(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).encode()


def read_text(archive, name):
    return archive.read(name).decode("utf-8-sig")


def normalized(text):
    # 原始包中存在 CR CR LF。按题号注释匹配，不能依赖初稿行号。
    return text.replace("\r", "")


def read_csv(archive, name):
    return list(csv.DictReader(io.StringIO(normalized(read_text(archive, name)))))


def verify_markers(key, paper, answers, rows):
    stems = re.findall(r"^% +(\w+) +(\S+) +(\S+)题 +(\d+) 分 +\| +原扫描第 (\d+) 页",
                       normalized(paper), re.M)
    solutions = re.findall(r"^% +(\w+) +(\S+) +(\S+)题，原卷第 (\d+) 页",
                            normalized(answers), re.M)
    expected = [(key, q["题号"], q["题型"], q["分值"], q["题干起始扫描页"]) for q in rows]
    require(stems == expected, key + " 题面与索引不符")
    require(solutions == [(k, n, t, p) for k, n, t, _, p in expected], key + " 解析与索引不符")


def build(archive):
    """只按预期文件名读取成员，不解压源目录，不执行附件主文件。"""
    from exam_tex import parse_paper
    files = archive.infolist()
    require(len(files) < 4000 and sum(f.file_size for f in files) < 160_000_000, "压缩包过大")
    names = {f.filename for f in files}
    require(len(names) == len(files), "压缩包存在重名文件")
    roots = [n.removesuffix("题目索引.csv") for n in names if n.endswith("题目索引.csv")]
    require(len(roots) == 1, "需要唯一的题目索引")
    prefix = roots[0]
    volumes = json.loads(VOLUMES.read_text(encoding="utf8"))
    groups = json.loads(GROUPS.read_text(encoding="utf8"))
    questions = read_csv(archive, prefix + "题目索引.csv")
    solutions = read_csv(archive, prefix + "详解索引.csv")
    by_paper = defaultdict(list)
    for q, s in zip(questions, solutions, strict=True):
        key = q["卷次"]
        require((key, q["题号"], q["题型"], q["校对说明"]) ==
                (s["卷次"], s["题号"], s["题型"], s["扫描备注"]), key + " 两份索引不符")
        require(s["试题文件"] == q["源文件"] == f"papers/{key}.tex"
                and s["解析文件"] == f"solutions/{key}.tex", key + " 文件名不符")
        by_paper[key].append((q, s))
    require(by_paper.keys() == volumes.keys(), "卷次与清单不一致")
    index, drafts, diagrams = {}, {}, {}
    for key, pairs in by_paper.items():
        volume = volumes[key]
        require(re.fullmatch(r"\d{4}[AB]?", key), "非法卷次")
        first, last = map(int, volume["pages"].split("–"))
        paper = read_text(archive, prefix + f"papers/{key}.tex")
        answers = read_text(archive, prefix + f"solutions/{key}.tex")
        verify_markers(key, paper, answers, [q for q, _ in pairs])
        parsed = parse_paper(paper, answers)
        entries = index[key] = []
        for i, ((q, s), item) in enumerate(zip(pairs, parsed, strict=True), 1):
            label = key + " " + q["题号"]
            kind, score = q["题型"], int(q["分值"])
            page, image_page = q["题干起始扫描页"], q["题图扫描页"]
            require(q["科目代码"] == volume["code"] and score > 0 and first <= int(page) <= last
                    and (not image_page or first <= int(image_page) <= last), label + " 科目、分值或页码异常")
            concept = s["考点"]
            require(concept == item["concept"] and s["教材小节及起页"] == item["reference"],
                    label + " 解析考点或教材小节不符")
            topic, sep, detail = concept.partition(" · ")
            if not sep:
                require(concept in groups, label + " 请先补充主考点映射")
                topic, detail = groups[concept], concept
            entry = [kind, q["题号"], score, topic, detail, page, image_page,
                     item["reference"], q["校对说明"]]
            entries.append(entry)
            figure, diagram = item["figure"], item["diagram"]
            require(figure == q["题图文件"] and bool(figure) == bool(image_page), label + " 题图不符")
            if figure:
                require(re.fullmatch(rf"figures/{key}/p\d+-\d+\.png", figure)
                        and prefix + figure in names, label + " 缺少题图")
            if diagram:
                require(diagram == f"solutions/diagrams/{key}-{i:02d}.tex", label + " 解答图题序不符")
                diagrams[diagram] = read_text(archive, prefix + diagram)
            require(item["stem"] and item["answer"] and item["steps"], label + " 题解缺项")
            drafts[f"{key}-{i}"] = dict(item, number=q["题号"], paper=key)
        require(len(entries) == len(set(r[1] for r in entries)) == volume["total"]
                and sum(r[2] for r in entries) == volume["score"]
                and Counter(r[0] for r in entries) == Counter(volume["counts"]), key + " 总量或题号不符")
    require({prefix + d for d in diagrams} == {f for f in names if f.startswith(prefix + "solutions/diagrams/")
                                               and f.endswith(".tex")}, "存在未匹配的解答图")
    return prefix, index, drafts, diagrams


def png(data):
    require(data.startswith(b"\x89PNG\r\n\x1a\n") and len(data) <= 4_000_000, "图片格式或大小异常")
    return "data:image/png;base64," + base64.b64encode(data).decode("ascii")


def save_preview(archive, prefix, index, drafts, diagrams, skip_diagrams):
    # 在项目、public 和源资料目录之外生成。只在所有题目都成功后原子切换当前版本。
    STORE.mkdir(mode=0o700, parents=True, exist_ok=True)
    digest = hashlib.sha256(packed(sorted(index.items()))).hexdigest()
    with tempfile.TemporaryDirectory(dir=STORE) as folder:
        temp = Path(folder)
        if diagrams and not skip_diagrams:
            from exam_diagrams import render_diagrams
            render_diagrams(diagrams, temp)
        data = temp / "items"
        data.mkdir()
        for name, row in drafts.items():
            record = row.copy()
            if row["figure"]:
                record["figure"] = png(archive.read(prefix + row["figure"]))
            record["diagramMissing"] = bool(row["diagram"]) and skip_diagrams
            if row["diagram"]:
                path = temp / (Path(row["diagram"]).stem + ".png")
                record["diagram"] = "" if skip_diagrams else png(path.read_bytes())
            (data / (name + ".json")).write_bytes(packed(record))
        batch = os.urandom(12).hex()
        manifest = temp / "manifest.json"
        manifest.write_bytes(packed(dict(version=1, index=digest, batch=batch)))
        data.rename(STORE / batch)
        manifest.replace(STORE / "manifest.json")
    print("已生成本机预览", STORE / batch)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("zip", type=Path, help="含题目索引、详解索引、题面和解答的 LaTeX ZIP")
    parser.add_argument("--index", action="store_true", help="更新统计元数据")
    parser.add_argument("--local", action="store_true", help="创建仅限本机的题解预览")
    parser.add_argument("--without-diagrams", action="store_true", help="缺少制图依赖时显式略过解答图")
    args = parser.parse_args()
    with ZipFile(args.zip) as archive:
        prefix, index, drafts, diagrams = build(archive)
        print(f"{len(index)} 卷，{len(drafts)} 题，{sum(bool(q['figure']) for q in drafts.values())} 张题图，"
              f"{len(diagrams)} 份解答配图，{sum(bool(e[-1]) for v in index.values() for e in v)} 条校对备注")
        if args.local:
            require(args.index or index == json.loads(INDEX.read_text(encoding="utf8")), "请先核对并更新索引")
            save_preview(archive, prefix, index, drafts, diagrams, args.without_diagrams)
        if args.index:
            INDEX.write_text(json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf8")


if __name__ == "__main__":
    main()
