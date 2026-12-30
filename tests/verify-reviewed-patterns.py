"""Check only the authorised V0.4.10 amendments. Never write to the bank or artwork."""
from hashlib import sha256
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "src/modules/content/patterns"
BASE = "004d219c862aad963a55858a6a6ba6f79a8caafe0d00308d5055d4be28c6e554"
INDEX = "3b9374977d8c1490362342779273853195edcda1fa61e0df9981a8c528e560f2"
ART = "2df14712e4e25cfb2a99cbc90ca54a173b5d1390e411195dff46e947b0429bc3"
LINKS = "252d249b3745aa72486d13907179b5917ad86a84ba6667a91e86abeddc9587f5"


def require(ok, reason):
    if not ok:
        raise AssertionError(reason)


def check(site=None):
    current = (DATA / "bank.json").read_bytes()
    bank = json.loads(current)
    require([r["id"] for r in bank] == [f"type-{n:03}" for n in range(1, 305)], "题号或顺序有误")
    require(len(set(r["group"] for r in bank)) == 17, "分组有误")

    # Reverse just these four edits in memory and verify the exact submitted bytes.
    # Any additional edit, including moving an option or replacing an image, fails the gate.
    edits = [
        (52, "answer", "$92.896$ MPa", "适用欧拉公式，临界应力约为 $92.896$ MPa"),
        (109, "stem", "先判断能否使用欧拉公式，再求临界应力。 选择最接近的结果。",
         "先校核欧拉公式的适用条件，再选出最接近该压杆临界应力的数值。"),
        (157, "answer", "$51.504$ MPa", "适用欧拉公式，临界应力约为 $51.504$ MPa"),
        (215, "explanation", "64 cos^2 30", r"64 \cos^2 30"),
    ]
    previous = current
    for number, field, old, new in edits:
        actual = bank[number - 1][field]
        require(new in actual, (number, field))
        before, after = [json.dumps(s, ensure_ascii=False)[1:-1].encode() for s in (old, new)]
        require(previous.count(after) == 1, (number, "修改项不唯一"))
        previous = previous.replace(after, before)
    require(sha256(previous).hexdigest() == BASE, "送校版之外的未授权题库差异")
    require(sha256((DATA / "order.json").read_bytes()).hexdigest() == LINKS, "课程关联变化")
    index = (DATA / "drawings.json").read_bytes()
    require(sha256(index).hexdigest() == INDEX, "送校版图件索引变化")
    keys = sorted(json.loads(index))
    require(len(keys) == 314 and sum(k.endswith("-solution") for k in keys) == 26, "图件数变化")
    for base in [ROOT / "public"] + ([site] if site else []):
        folder = base / "mechanics"
        require(sorted(p.stem for p in folder.glob("type-*.svg")) == keys, f"{folder} 图件清单不符")
        digest = sha256()
        for k in keys:
            digest.update((folder / (k + ".svg")).read_bytes())
        require(digest.hexdigest() == ART, f"{folder} 图件内容变化")
    print("304 questions, 17 groups, exactly 4 authorised edits, 314 unchanged diagrams.")
    print("Bank SHA-256", sha256(current).hexdigest())


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--site", type=Path, help="Also check the exported website, e.g. --site out")
    check(parser.parse_args().site)
