"""Independently check drawn forces, directions and distances against bank.json."""
import json
from math import atan2, cos, degrees, hypot, isclose, radians, sin
from pathlib import Path
import re
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
BANK = ROOT / "src/modules/content/patterns/bank.json"
FIGURES = ROOT / "public/mechanics"
CABLE = {23, 36, 56, 76, 148, 154, 188, 208, 253, 258, 277, 280}
RAIL = {15, 64, 78, 143, 192, 205, 212, 220, 259, 300}
LINK = {46, 62, 129, 147, 156, 203, 245, 268, 276, 283, 296}
SHAFT = {89, 136, 142, 168, 198, 214, 285, 294, 303}
CONTACT = {51, 116}


def image(row, solution=False):
    return ET.parse(FIGURES / (row["id"] + ("-solution" if solution else "") + ".svg")).getroot()


def values(string):
    return [float(n) for n in re.findall(r"[+-]?\d+(?:\.\d+)?", string.replace("−", "-"))]


def parameter(stem, symbol):
    return values(stem.split(symbol + "=", 1)[1])[0]


def labels(root):
    return ["".join(t.itertext()) for t in root.findall(".//{*}text")]


def one(root, name):
    node, = root.findall(f".//*[@class='{name}']")
    return node


def coords(node, *attributes):
    return [float(node.get(key)) for key in attributes]


def path(root, name, marker=None):
    node = one(root, name)
    if marker:
        assert node.get("marker-end") == f"url(#{marker})", node.attrib
        head, = root.findall(f".//{{*}}marker[@id='{marker}']")
        assert head.get("orient") == "auto"
    return values(node.get("d"))


def near(actual, expected):
    assert len(actual) == len(expected) and all(
        isclose(a, b, abs_tol=.01) for a, b in zip(actual, expected)
    ), (actual, expected)


def dimension(root, name, length, start, end):
    x, y, u, v = path(root, name)
    near([x, u, v], [start, end, y])
    assert f"{name} = {length:g} m" in labels(root)
    return y


def check_cable(root, stem, end, y, k, top):
    angle, = [float(n) for n in re.findall(r"(\d+)°", stem)]
    assert k < end and top < y
    assert {"K", "水平", f"{angle:g}°", "T"} <= set(labels(root))
    near(path(root, "cable"), [end, y, k, top])
    near([degrees(atan2(y-top, end-k))], [angle])
    x1, y1, x2, y2 = path(root, "T", "reaction")
    near([x1, y1], [end, y])
    assert k < x2 < end and top < y2 < y
    near([degrees(atan2(y-y2, end-x2))], [angle])
    a, b, u, v = path(root, "horizontal")
    near([b, v], [top, top])
    arc = path(root, "angle")
    r = arc[2]
    assert k < a < k+r < u
    near(arc, [k+r, top, r, r, 0, 0, 1, k+r*cos(radians(angle)), top+r*sin(radians(angle))])


def check_beam(row, number):
    root, stem = image(row), row["stem"]
    o, top, width, height = coords(one(root, "beam"), "x", "y", "width", "height")
    end, y = o+width, top+height/2
    c, s = parameter(stem, "c"), parameter(stem, "s")
    p = o+width*c/s
    assert "O" in labels(root)
    assert y < dimension(root, "c", c, o, p) < dimension(root, "s", s, o, end)
    x, a, u, b = path(root, "P", "arr")
    near([x, u], [p, p])
    assert a < b <= top < b+4
    forces = list(map(float, re.findall(r"([\d.]+)\$?\s*kN", stem)))
    assert f"P = {forces[0]:g} kN" in labels(root)
    if number in RAIL:
        assert not root.findall(".//*[@data-support]")
        x, a, u, b = path(root, "Q", "arr")
        near([x, u], [end, end])
        assert a < b <= top < b+4 and f"Q = {forces[1]:g} kN" in labels(root)
        return
    left, = root.findall(".//*[@data-support='pin']/{*}circle")
    upper, = root.findall(".//*[@data-support='ceiling-pin']/{*}circle")
    joint, = [node for node in root.findall(".//*[@data-joint='pin']") if node not in (upper, left)]
    near(coords(left, "cx", "cy"), [o, y])
    near(coords(joint, "cx", "cy"), [end, y])
    k, ky = coords(upper, "cx", "cy")
    if number in CABLE:
        check_cable(root, stem, end, y, k, ky)
        return
    x, v, w, h = coords(one(root, "link"), "x", "y", "width", "height")
    near([k, x+w/2, v, v+h], [end, end, ky, y])
    if "H=" in stem:
        mm = parameter(stem, "H")
        assert f"H = {mm:g} mm" in labels(root)
        x1, y1, x2, y2 = path(root, "H")
        near([x1, y1, y2, h], [x2, ky, y, width*mm/(1000*s)])
    else:
        assert "K" in labels(root)


def check_torsion(row):
    root = image(row)
    c, s, first, last = values(row["stem"])
    start, y, right = path(root, "axis", "axis-tip")
    view_x, view_y, u, v = path(root, "view", "axis-tip")
    assert right > 460 and u < view_x and view_y == v
    near([start, y], [80, 102])
    assert {"+x", "从右端向左观察，逆时针为正", "按右手螺旋规则，正扭矩矢量沿 +x"} <= set(labels(root))
    assert labels(root).count("N·m") == 2
    cut = 80 + 380*c/(c+s)
    near([float(img.find(".//*[@data-cut]").get("data-cut")) for img in (root, image(row, True))],
         [cut, cut])
    assert dimension(root, "c", c, start, cut) == dimension(root, "s", s, cut, 460)
    arcs = root.findall(".//*[@class='torque']")
    assert len(arcs) == 2
    for i, (arc, x, torque) in enumerate(zip(arcs, (cut, 460), (first, last))):
        # Positive right-hand torque points at the right-hand observer. SVG y grows down.
        name, sign = ("ccw", 1) if torque > 0 else ("cw", -1)
        assert arc.get("marker-end") == f"url(#{name})"
        assert labels(root)[i] == f"{torque:+g}"
        d = values(arc.get("d"))
        r = d[2]
        near(d, [x, y+sign*r, r, r, 0, 0, int(torque < 0), x, y-sign*r])


def check_particle(row):
    prompt, root = image(row), image(row, True)
    angle, weight = values(row["stem"])
    slope, base, push, gravity = prompt.findall(".//{*}g/{*}path")
    body, = prompt.findall(".//{*}circle")
    cx, cy = coords(body, "cx", "cy")
    a, b, u, v = values(push.get("d"))
    assert a < u < cx and push.get("marker-end") == "url(#arr)"
    near([b, v], [cy, cy])
    a, b, u, v = values(gravity.get("d"))
    near([a, b, u], [cx, cy, cx])
    baseline = values(base.get("d"))[1]
    assert cy < v < baseline-5 and gravity.get("marker-end") == "url(#arr)"
    g, = [t for t in prompt.findall(".//{*}text") if t.text == "G"]
    assert float(g.get("y")) < baseline-5  # 051 formerly had G crossed by the base.
    assert {f"G = {weight:g} N", "P", "R", f"{angle:g}°"} <= set(labels(root))
    x, y = coords(one(root, "particle"), "cx", "cy")
    assert len(root.findall(".//{*}path[@marker-end]")) == 3
    vectors = []
    for name in ("P", "G", "R"):
        a, b, u, v = path(root, name, "reaction" if name == "R" else "arr")
        near([a, b], [x, y])
        vectors.append((u-x, y-v))
    (px, py), (gx, gy), (rx, ry) = vectors
    assert px > 0 > gy and rx < 0 < ry
    near([py, gx, px+rx, gy+ry], [0, 0, 0, 0])
    # Check the real prompt slope as well as the dashed tangent in the free-body diagram.
    for a, b, u, v in (values(slope.get("d")), path(root, "tangent")):
        near([degrees(atan2(b-v, u-a)), (rx*(u-a) + ry*(b-v))/hypot(u-a, b-v)], [angle, 0])
    arc = path(root, "angle")
    r = arc[2]
    near(arc, [x, y-r, r, r, 0, 0, 0, x-r*sin(radians(angle)), y-r*cos(radians(angle))])


if __name__ == "__main__":
    bank = {int(r["id"].split("-")[1]): r for r in json.loads(BANK.read_text(encoding="utf8"))}
    required = CABLE | RAIL | LINK | SHAFT | CONTACT
    assert len(required) == 44
    for number in sorted(required):
        row = bank[number]
        try:
            if number in SHAFT:
                check_torsion(row)
            elif number in CONTACT:
                check_particle(row)
            else:
                check_beam(row, number)
        except (AssertionError, ValueError, AttributeError) as error:
            raise AssertionError(f"{row['id']} {row['title']}: {error}") from error
    print("Verified 33 beam and rail diagrams, 9 signed torque diagrams and 2 free-body diagrams.")
