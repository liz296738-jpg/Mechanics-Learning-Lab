"""从本地索引生成只含考试统计元数据的快照。禁止输出题干、答案和原卷。"""
import argparse
import csv
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
KINDS = ("填空", "选择", "判断", "作图", "计算", "证明")


def load(folder, name):
    with (folder / name).open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def pages(value):
    pair = [int(n) for n in value.split("–")]
    if len(pair) > 2 or pair[0] <= 0 or pair[0] > pair[-1]:
        raise ValueError("非法页码 " + value)
    return pair[0], pair[-1]


def extract(folder):
    volumes = {}
    items = {}
    for row in load(folder, "01卷次与去重.csv"):
        key = row["卷次"]
        match = re.fullmatch(r"(\d{4})([AB]?)", key)
        if not match or key in volumes or not row["代码"].isdigit():
            raise ValueError("卷次或科目编号错误 " + key)
        year, section = match.groups()
        volumes[key] = dict(year=int(year), code=row["代码"], section=section or None,
                            pages=row["D 页"], total=int(row["总题"]), score=int(row["分值"]),
                            counts={k: int(row[k]) for k in KINDS},
                            inferred="年份据" in row["备注"] or "年份裁缺" in row["备注"])
        items[key] = []
    seen = set()
    for row in load(folder, "02小题考法表.csv") + load(folder, "03大题模型表.csv"):
        key = row["卷次"]
        paper = volumes[key]
        start, end = pages(paper["pages"])
        first, last = pages(row["D 页"])
        kind, number = row["题型"], row["卷面题号"]
        topic, detail = row["主知识点"].strip(), row["次知识点"].strip()
        points = int(row["分值"])
        identity = (key, kind, number)
        if (identity in seen or row["代码"] != paper["code"] or kind not in KINDS
                or not (start <= first <= last <= end) or points <= 0 or not topic or not number
                or len(topic) > 30 or len(detail) > 40):
            raise ValueError("请核对索引 " + str(identity))
        seen.add(identity)
        items[key].append([kind, number, points, topic, detail, row["D 页"]])
    for key, paper in volumes.items():
        entries = items[key]
        if not entries or len(entries) != paper["total"] or sum(e[2] for e in entries) != paper["score"]:
            raise ValueError(key + " 总题数或卷面分不符")
        if Counter(e[0] for e in entries) != Counter(paper["counts"]):
            raise ValueError(key + " 题型分布不符")
    if not volumes:
        raise ValueError("索引为空")
    return dict(sorted(volumes.items(), key=lambda pair: -pair[1]["year"])), items


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path, help="包含 01、02、03 三个 CSV 的索引表目录")
    parser.add_argument("--write-volumes", action="store_true", help="仅更新卷次清单，逐题数据使用 import_exams.py")
    args = parser.parse_args()
    meta, questions = extract(args.folder)
    print(f"已核验 {len(meta)} 卷、{sum(map(len, questions.values()))} 题")
    if args.write_volumes:
        target = ROOT / "src/modules/content/demo/volumes.json"
        target.write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
