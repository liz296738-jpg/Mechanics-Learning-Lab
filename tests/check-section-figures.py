"""Verify the published section drawings against the stems, independently of the generator."""

import argparse
from collections import Counter
from fractions import Fraction
import json
from math import atan2, degrees, dist, isclose
from pathlib import Path
import re
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
BANK = ROOT / "src/modules/content/patterns"
NUMBER = re.compile(r"[-+]?\d+(?:\.\d+)?")


def numbers(text):
    return tuple(map(float, NUMBER.findall(text)))


def close(actual, expected):
    assert len(actual) == len(expected) and all(
        isclose(a, b, abs_tol=0.002) for a, b in zip(actual, expected)
    ), (actual, expected)


def attrs(node, *keys):
    return tuple(float(node.get(key)) for key in keys)


def one(svg, name, key="class"):
    hits = svg.findall(f".//*[@{key}='{name}']")
    assert len(hits) == 1, (key, name, len(hits))
    return hits[0]


def bounds(node):
    x, y, width, height = attrs(node, "x", "y", "width", "height")
    return x, y, x+width, y+height


def point(svg, name):
    return attrs(one(svg, name), "cx", "cy")


def line(svg, name, key="data-axis"):
    return numbers(one(svg, name, key).get("d"))


def dimension(svg, name, a, b, vertical=False):
    x1, y1, x2, y2 = line(svg, name, "data-dim")
    actual = (y1, y2, x2-x1) if vertical else (x1, x2, y2-y1)
    close(actual, (a, b, 0))


def loads(svg):
    return [numbers(n.get("d")) for n in svg.findall(".//*[@marker-end='url(#arr)']")]


def rectangle(svg, row, text):
    stem = row["stem"]
    b, h = numbers(stem)[:2]
    x, y, right, base = bounds(one(svg, "section"))
    cx, cy = (x+right)/2, (y+base)/2
    assert isclose((right-x)/(base-y), b/h)
    dimension(svg, "b", x, right)
    dimension(svg, "h", y, base, True)
    assert {f"b = {b:g} mm", f"h = {h:g} mm"} <= set(text)
    close(line(svg, "z")[1::2], (cy, cy))
    if "底边轴" in stem:
        close(point(svg, "centroid"), (cx, cy))
        close(line(svg, "z-prime")[1::2], (base, base))
        dimension(svg, "h/2", cy, base, True)
        assert {"形心轴 z", "底边轴 z′", "h/2"} <= set(text)
    elif "中性轴" in stem:
        depth = numbers(stem.split("中性轴下方")[1])[0]
        a, v = point(svg, "sample")
        assert x < a < right and cy < v < base
        close(((v-cy)*h/(base-y),), (depth,))
        dimension(svg, "offset", cy, v, True)
        assert {"中性轴 z", "上缘", "下缘", "A", f"{depth:g} mm"} <= set(text)
    else:
        mz, my = numbers(stem)[2:4]
        assert {"+x 向外", "+y", "+z", f"My = +{my:g} kN·m", f"Mz = +{mz:g} kN·m"} <= set(text)
        close(point(svg, "normal"), (cx, cy))
        close(point(svg, "outward"), (cx, cy))
        for kind in ("data-axis", "data-moment"):
            a, v, c, w = line(svg, "y", kind)
            assert a == c == cx and w < v
            a, v, c, w = line(svg, "z", kind)
            assert v == w == cy and c < a
        assert len(svg.findall(".//*[@marker-end='url(#moment-tip)']")) == 2
        # Looking at +x, +z points left and +y up. Check all corners.
        stresses = {(u, v): 12e6*(my*v/(h*b**3) - mz*u/(b*h**3))
                    for u in (h/2, -h/2) for v in (-b/2, b/2)}
        assert max(stresses, key=stresses.get) == (-h/2, b/2)
        option = row["options"]["ABCD".index(row["answer"][0])]
        assert float(f"{max(stresses.values()):.5g}") == numbers(option)[0]


def radial(svg, row, text):
    d, torque, ratio = numbers(row["stem"])[:3]
    x, y, radius = attrs(one(svg, "section"), "cx", "cy", "r")
    close(point(svg, "center"), (x, y))
    close(point(svg, "sample"), (x+radius*ratio, y))
    dimension(svg, "rho", x, x+radius*ratio)
    a, v, c, w = line(svg, "R", "data-dim")
    close((a, v, dist((a, v), (c, w))), (x, y, radius))
    rho = "ρ = R" if ratio == 1 else f"ρ = {ratio:g} R"
    assert {"O", "A", "R", "ρ", rho, f"d = {d:g} mm", f"T = {torque:g} N·m"} <= set(text)
    assert "c" not in text
    # Clockwise torque arc, concentric with the shaft and outside the rim.
    (a, v, rx, ry, rotation, large, sweep, c, w), = loads(svg)
    assert rx == ry > radius and rotation == large == 0 and sweep == 1
    assert a == c < x and v > y > w
    close((dist((a, v), (x, y)), dist((c, w), (x, y))), (rx, ry))


def pin(svg, row, text):
    d, force, h = numbers(row["stem"])[:3]
    assert {"销钉", "中板", "两处剪切面", "中板挤压投影", f"d = {d:g} mm", f"h = {h:g}",
            f"P = {force:g} kN"} <= set(text)
    assert text.count("P/2") == text.count("外板") == 2
    x, y, right, base = bounds(one(svg, "pin"))
    left, top, end, bottom = bounds(one(svg, "middle"))
    upper, lower = sorted((bounds(n) for n in svg.findall(".//*[@class='outer']")), key=lambda p: p[1])
    assert left < x < right < end and y < upper[1] < lower[3] < base
    close((upper[3], lower[1], bottom-top), (top, bottom, (right-x)*h/d))
    dimension(svg, "d", x, right)
    dimension(svg, "h", top, bottom, True)
    assert len(svg.findall(".//*[@data-plane]")) == 2
    for i, seam in enumerate((top, bottom), 1):
        close(line(svg, str(i), "data-plane"), (x, seam, right, seam))
    a, v, c, w = bounds(one(svg, "bearing"))
    close((c-a, w-v), (right-x, bottom-top))
    dimension(svg, "bearing-width", a, c)
    dimension(svg, "bearing-height", v, w, True)
    pull = sorted(loads(svg), key=lambda p: p[1])
    assert len(pull) == 3
    for i, ((a, v, c, w), plate) in enumerate(zip(pull, (upper, (left, top, end, bottom), lower))):
        close((v, w), ((plate[1]+plate[3])/2,)*2)
        if i == 1:
            assert a < c and abs(a-end) <= 2
        else:
            assert a > c and abs(a-plate[0]) <= 2


def tee(svg, row, text):
    b, t, h, w, moment = map(Fraction, NUMBER.findall(row["stem"])[:5])
    x, y, right, seam = bounds(one(svg, "flange"))
    left, top, end, base = bounds(one(svg, "web"))
    scale = (right-x)/b
    close((seam, x+right, seam-y, end-left, base-top), (top, left+end, t*scale, w*scale, h*scale))
    dimension(svg, "flange-width", x, right)
    dimension(svg, "web-width", left, end)
    dimension(svg, "flange-depth", y, seam, True)
    dimension(svg, "web-depth", top, base, True)
    assert Counter(f"{float(v):g}" for v in (b, t, h, w)) <= Counter(text)
    assert {"z", "基准 y = 0", "单位 mm", "yc"} <= set(text)
    # Independently subtract the two cutouts from an enclosing rectangle.
    # All integrals and shifts are about the bottom edge.
    area = b*(h+t) - (b-w)*h
    yc = (b*(h+t)**2 - (b-w)*h**2)/(2*area)
    inertia = (b*(h+t)**3 - (b-w)*h**3)/3 - area*yc**2
    cy = base - scale*yc
    close(point(svg, "centroid"), ((x+right)/2, cy))
    close(line(svg, "z")[1::2], (cy, cy))
    dimension(svg, "centroid", cy, base, True)
    stress = 10**6*moment*max(yc, h+t-yc)/inertia
    assert float(f"{float(stress):.5g}") == numbers(row["answer"][0])[0]


def spring(svg, row, text):
    force, limit = numbers(row["stem"])[:2]
    assert {"等效轴向刚度 k", f"P = {force:g} kN", f"δ ≤ {limit:g} mm"} <= set(text)
    assert not {"S", "c"} & set(text)
    (a, v, c, w), = loads(svg)
    x, y = point(svg, "end")
    assert x < a < c and y == v == w
    start, _, end, _ = line(svg, "delta", "data-dim")
    assert start < end == x


def shear(svg, row, text):
    assert {"母线正向", "45°", "拉伸主方向", f"τ = {numbers(row['stem'])[0]:g} MPa"} <= set(text)
    x, y, right, base = bounds(one(svg, "element"))
    arrows = loads(svg)
    assert len(arrows) == 4
    assert any(v == w < y and a < c for a, v, c, w in arrows)
    assert any(v == w > base and a > c for a, v, c, w in arrows)
    assert any(a == c < x and v < w for a, v, c, w in arrows)
    assert any(a == c > right and v > w for a, v, c, w in arrows)
    a, v, c, w = line(svg, "generator", "class")
    assert a == x and v == w == base and c > right
    a, v, c, w = line(svg, "principal", "class")
    assert a == x and v == base and c-a == v-w > 0
    a, v, rx, ry, rotation, large, sweep, c, w = line(svg, "angle", "class")
    assert rx == ry and a-x == rx and v == base and rotation == large == sweep == 0
    close((dist((x, base), (c, w)), degrees(atan2(base-w, c-x))), (rx, 45))


def weight(svg, row, text):
    length, gamma = numbers(row["stem"])[:2]
    assert {"q = γA", f"c = {length:g} m", f"γ = {gamma:g} kN/m³", "自由端无附加载荷"} <= set(text)
    x, y, right, base = bounds(one(svg, "rod"))
    dimension(svg, "c", y, base, True)
    a, v, c, w = line(svg, "x")
    assert a == c and w < v == base
    arrows = sorted(loads(svg), key=lambda p: p[1])
    assert len(arrows) >= 4
    pitch = (base-y)/len(arrows)
    for i, (a, v, c, w) in enumerate(arrows):
        assert a == c == (x+right)/2 and y < v < w < base
        close(((v+w)/2,), (y+(i+0.5)*pitch,))


CHECKS = {
    rectangle: [16, 35, 42, 49, 104, 140, 141, 150, 211, 217, 299],
    radial: [3, 18, 25, 63, 72, 159],
    pin: [14, 24, 30, 53, 113, 151, 162, 166, 227, 239],
    tee: [130, 172, 184, 298, 302],
    spring: [50, 137, 177],
    shear: [256],
    weight: [260],
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--figures", type=Path, default=ROOT / "public/mechanics")
    figures = parser.parse_args().figures
    rows = {r["id"]: r for r in json.loads((BANK / "bank.json").read_text("utf8"))}
    drawings = json.loads((BANK / "drawings.json").read_text("utf8"))
    seen = set()
    for check, ids in CHECKS.items():
        for n in ids:
            key = f"type-{n:03}"
            assert key not in seen
            seen.add(key)
            try:
                svg = ET.parse(figures / f"{key}.svg").getroot()
                assert attrs(svg, "width", "height") == (560, drawings[key]["height"])
                text = ["".join(n.itertext()) for n in svg.findall(".//{*}text")]
                markers = {m.get("id") for m in svg.findall(".//{*}marker")}
                for path in svg.findall(".//{*}path"):
                    for attr in ("marker-start", "marker-end"):
                        if ref := path.get(attr):
                            assert ref[5:-1] in markers, ref
                check(svg, rows[key], text)
            except (AssertionError, KeyError, IndexError, ValueError) as e:
                raise AssertionError(f"{key} {rows[key]['title']}: {e}") from e
    print(f"Verified {len(seen)} section and load drawings", {f.__name__: len(v) for f, v in CHECKS.items()})


if __name__ == "__main__":
    main()
