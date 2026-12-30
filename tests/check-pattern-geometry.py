"""Check exercise SVG geometry and plotted labels against the student-facing data."""
from collections import Counter
import json
from math import isclose
from pathlib import Path
import re
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
BANK = ROOT / "src/modules/content/patterns/bank.json"
FIGURES = ROOT / "public/mechanics"
SVG = "{http://www.w3.org/2000/svg}"
NUMBER = re.compile(r"[+-]?\d+(?:\.\d+)?")


def parameter(stem, symbol):
    match = re.search(rf"\b{symbol}\s*=\s*(\d+(?:\.\d+)?)", stem)
    assert match, f"Missing {symbol} in question"
    return float(match[1])


def diagram(row, solution=False):
    filename = row["id"] + ("-solution" if solution else "") + ".svg"
    return ET.parse(FIGURES / filename).getroot()


def labels(image):
    return ["".join(node.itertext()).strip().replace("−", "-")
            for node in image.iter(SVG + "text")]


def check_path(path, commands, expected):
    data = path.get("d")
    assert "".join(re.findall("[A-Za-z]", data)) == commands, data
    actual = list(map(float, NUMBER.findall(data)))
    assert len(actual) == len(expected) and all(
        isclose(a, b, abs_tol=0.05) for a, b in zip(actual, expected)
    ), (actual, expected)


def check_sign(group, value, start, end, axis, height):
    sign = "+" if value > 0 else "-"
    assert group.get("data-sign") == sign, (value, group.attrib)
    circle, = group.iter(SVG + "circle")
    x, y, radius = map(float, (circle.get("cx"), circle.get("cy"), circle.get("r")))
    assert start < x - radius < x + radius < end, (x, radius, start, end)
    assert radius < abs(axis - y) < abs(height(x)) - radius, (x, y, radius, axis)
    assert (axis - y) * value > 0, (x, y, value)
    # Check the strokes themselves so a mislabeled minus cannot pass as a plus.
    mark, = group.iter(SVG + "path")
    x1, _, x2, *vertical = map(float, NUMBER.findall(mark.get("d")))
    assert x - radius < x1 < x < x2 < x + radius, (x, radius, x1, x2)
    expected = [x1, y, x2]
    if sign == "+":
        _, y1, y2 = vertical
        assert y - radius < y1 < y < y2 < y + radius, (y, radius, y1, y2)
        expected.extend([x, y1, y2])
    check_path(mark, "MHMV" if sign == "+" else "MH", expected)


def check_axes(image, plot, symbol, right, axis):
    horizontal, = plot.findall(f".//{SVG}path[@class='axis']")
    assert horizontal.get("marker-end") == "url(#axis-tip)", f"{symbol}: missing x arrow"
    vertical, = plot.findall(f".//{SVG}path[@class='vertical-axis']")
    assert vertical.get("marker-end") == "url(#axis-tip)", f"{symbol}: missing vertical arrow"
    marker, = image.findall(f".//{SVG}marker[@id='axis-tip']")
    assert marker.get("orient") == "auto", marker.attrib
    tip, = marker.iter(SVG + "path")
    fill = tip.get("fill", marker.get("fill", ""))
    assert re.fullmatch(r"#[a-fA-F0-9]{6}", fill) and tip.get("d"), tip.attrib
    assert max(bytes.fromhex(fill[1:])) < 160, f"Expected dark arrowhead, got {fill}"
    # In marker coordinates the tip must point right before orient="auto" rotates it.
    points = list(map(float, NUMBER.findall(tip.get("d"))))
    ref_x, ref_y = float(marker.get("refX")), float(marker.get("refY"))
    assert (ref_x, ref_y) in zip(points[::2], points[1::2]), marker.attrib
    assert ref_x == max(points[::2]) and min(points[1::2]) < ref_y < max(points[1::2]), tip.attrib

    start, _, end = map(float, NUMBER.findall(horizontal.get("d")))
    assert 60 <= start <= 80 and right + 20 <= end <= right + 44, (start, end, right)
    check_path(horizontal, "MH", [start, axis, end])
    _, bottom, top = map(float, NUMBER.findall(vertical.get("d")))
    assert axis <= bottom <= axis + 15 and top < axis, (top, bottom, axis)
    assert (175 <= top < 208 if symbol == "M" else 0 < top < 26), (symbol, top)
    check_path(vertical, "MV", [80, bottom, top])

    position, = plot.findall(f".//{SVG}text[@class='axis-position']")
    assert "".join(position.itertext()).strip() == "x", labels(plot)
    x, y = float(position.get("x")), float(position.get("y"))
    assert end < x <= min(554, end + 36) and abs(y - axis) <= 12, (x, y, end, axis)
    quantity, = plot.findall(f".//{SVG}text[@class='axis-quantity']")
    unit = {"N": "kN", "T": "N·m", "V": "kN", "M": "kN·m"}[symbol]
    assert "".join(quantity.itertext()).strip() == f"{symbol} ({unit})", labels(plot)
    name, = quantity.findall(f"{SVG}tspan[@font-style='italic']")
    assert name.text == symbol, name.text
    x, y = float(quantity.get("x")), float(quantity.get("y"))
    assert quantity.get("text-anchor") == "end" and 55 <= x < 80, (symbol, x)
    assert top <= y <= top + 22, (symbol, y, top)


def check_plot(image, symbol, values, cut, axis, height, jump=False):
    """Compare plotted distances above the baseline with signed theoretical heights."""
    plots = image.findall(f".//{SVG}g[@data-plot='{symbol}']")
    assert len(plots) == 1, f"Expected one {symbol} plot, found {len(plots)}"
    plot = plots[0]
    right = 460 if symbol in ("N", "T") else 480
    check_axes(image, plot, symbol, right, axis)
    text = labels(plot)
    assert not any(re.search(r"[+⊕⊖±-]", label) for label in text), text
    numbers = [(node, label) for node, label in zip(plot.iter(SVG + "text"), text)
               if NUMBER.fullmatch(label)]
    assert len(numbers) == len(values), text
    for i, ((node, actual), target) in enumerate(zip(numbers, values)):
        assert isclose(float(actual), abs(target), rel_tol=5e-5), (actual, target)
        x, y = float(node.get("x")), float(node.get("y"))
        if symbol == "M":
            assert isclose(x, cut, abs_tol=0.05), (x, cut)
        else:
            assert (80 <= x < cut if i == 0 else cut < x <= right), (x, cut)
        assert (axis - y) * target > 0, (actual, y, axis)
    signs = plot.findall(f".//{SVG}g[@data-sign]")
    assert len(signs) == len(list(plot.iter(SVG + "circle"))) == (0 if symbol == "M" else 2)
    for group, value, start, end in zip(signs, values, (80, cut), (cut, right)):
        check_sign(group, value, start, end, axis, height)

    lines, = plot.findall(f".//{SVG}path[@class='ordinates']")
    assert float(lines.get("stroke-width")) == 1.1
    data = lines.get("d")
    assert re.fullmatch(r"(?:\s*M[\d.]+ [\d.]+V[\d.]+\s*)+", data), data
    drawn = set()
    for segment in data.split("M")[1:]:
        x, y, tip = map(float, NUMBER.findall(segment))
        assert 80 < x < right and x % 10 == 0 and x not in drawn, x
        drawn.add(x)
        assert isclose(y, axis, abs_tol=0.05) and isclose(axis - tip, height(x), abs_tol=0.05), (
            symbol, x, y, tip, axis, height(x))
    required = {x for x in range(90, right, 10)
                if abs(height(x)) >= 1 and not (jump and abs(x - cut) < 3)}
    assert required <= drawn, (symbol, "missing ordinates", required - drawn)
    profile, = plot.findall(f".//{SVG}path[@class='profile']")
    if jump:
        check_path(profile, "MVHVHV", [80, axis, axis - height(80), cut, axis - height(right), right, axis])
    return profile


def check_cut(row):
    c, s = (parameter(row["stem"], name) for name in ("c", "s"))
    expected_x = 80 + 380 * c / (c + s)
    for solution in (False, True):
        image = diagram(row, solution)
        cuts = [float(node.attrib["data-cut"]) for node in image.iter(SVG + "g")
                if "data-cut" in node.attrib]
        assert len(cuts) == 1 and isclose(cuts[0], expected_x, abs_tol=0.1), (
            "solution" if solution else "question", cuts, expected_x)
        if solution:
            first, last = map(float, NUMBER.findall(row["stem"])[-2:])
            left = first + last
            scale = 72 / max(abs(left), abs(last))
            symbol = "N" if row["area"] == "轴力图" else "T"
            check_plot(image, symbol, (left, last), expected_x, 105,
                       lambda x: scale * (left if x < expected_x else last), jump=True)


def check_section(row):
    b, h = (parameter(row["stem"], name) for name in ("b", "h"))
    assert h == 2 * b, (b, h)
    rect = diagram(row).findall(".//" + SVG + "rect")
    assert len(rect) == 1, f"Expected one section, found {len(rect)}"
    w, height = (float(rect[0].attrib[key]) for key in ("width", "height"))
    assert w > 0 and isclose(height / w, h / b), (w, height, b, h)


def check_shear_moment(row):
    stem = row["stem"]
    c = parameter(stem, "c")
    image = diagram(row, solution=True)
    if "集中力" in stem:
        force, s = (parameter(stem, name) for name in ("P", "s"))
        left = force * s / (c + s)
        cut = 80 + 400 * c / (c + s)
        axis = 26 + 150 * left / force
        check_plot(image, "V", (left, left - force), cut, axis,
                   lambda x: 150 * (left if x < cut else left - force) / force, jump=True)
        moment = check_plot(image, "M", (left * c,), cut, 276,
                            lambda x: 68 * min((x - 80) / (cut - 80), (480 - x) / (480 - cut)))
        check_path(moment, "MLL", [80, 276, cut, 208, 480, 276])
    else:
        assert "均布" in stem
        reaction = parameter(stem, "q") * c / 2
        shear = check_plot(image, "V", (reaction, -reaction), 280, 101,
                           lambda x: 75 * (280 - x) / 200)
        check_path(shear, "MVLV", [80, 101, 26, 480, 176, 101])
        moment = check_plot(image, "M", (reaction * c / 4,), 280, 276,
                            lambda x: 68 * (1 - ((x - 280) / 200)**2))
        check_path(moment, "MQ", [80, 276, 280, 140, 480, 276])


def check_drive(row):
    image = diagram(row)
    drive = image.find(f".//{SVG}g[@data-model='rotating']")
    assert drive is not None, "Rotating shaft needs a torque pair"
    assert {"输入", "输出", "转速 n"} <= set(labels(image))
    assert labels(image).count("T") == 2
    arrows = [NUMBER.findall(node.attrib["d"]) for node in drive.iter(SVG + "path")
              if "marker-end" in node.attrib]
    assert len(arrows) == 2
    dy = [float(coords[-1]) - float(coords[1]) for coords in arrows]
    assert dy[0] * dy[1] < 0, "Driving and resisting torques must oppose"


def check_fixed_shaft(row):
    c, s = (parameter(row["stem"], name) for name in ("c", "s"))
    image = diagram(row)
    arrows = [node for node in image.iter(SVG + "path") if "marker-end" in node.attrib]
    assert len(arrows) == 1
    x = float(NUMBER.findall(arrows[0].attrib["d"])[0])
    assert isclose(x, 80 + (470 - 80)*c/(c+s), abs_tol=0.1), (x, c, s)


def check_arrows_and_pins(row, tested):
    if not (FIGURES / (row["id"] + ".svg")).exists():
        return
    image = diagram(row)
    paths = list(image.iter(SVG + "path"))
    arcs = [p for p in paths if p.get("marker-end") in {"url(#cw)", "url(#ccw)"}]
    if arcs:
        tested["torsion figures"] += 1
        for arc in arcs:
            x, y1, rx, ry, rotate, large, sweep, end, y2 = map(float, NUMBER.findall(arc.get("d")))
            assert "A" in arc.get("d") and rx == ry == abs(y1-y2) / 2
            assert x == end and (y1+y2)/2 == 102 and rotate == large == 0
            assert sweep == int(y2 > y1)
            name = "cw" if sweep else "ccw"
            assert arc.get("marker-end") == f"url(#{name})"
            tip = image.find(f".//{SVG}marker[@id='{name}']")
            assert tip.get("orient") == "auto" and tip.get("refX") == tip.get("refY") == "0"
            tested["torque arrows"] += 1
        face = image.find(".//" + SVG + "circle")
        if face is not None:
            assert x == float(face.get("cx")) and (y1+y2)/2 == float(face.get("cy"))
            if row["title"] == "拉扭组合的危险点":
                p, = [p for p in paths if p.get("marker-end") == "url(#arr)"]
                start, a, finish, b = map(float, NUMBER.findall(p.get("d")))
                assert a == b == float(face.get("cy")) and finish > start > x + rx + 5
                tested["axial arrows"] += 1

    for support in image.iter(SVG + "g"):
        if support.get("data-support"):
            assert support.find(f"{SVG}circle[@data-joint='pin']") is not None
    if row["title"] == "无载外伸段的位移":
        pin = image.find(f".//{SVG}g[@data-support='roller']/{SVG}circle[@data-joint='pin']")
        beam = image.find(".//" + SVG + "rect")
        assert float(pin.get("cy")) - float(pin.get("r")) > float(beam.get("y")) + float(beam.get("height"))
        assert float(beam.get("x")) + float(beam.get("width")) > float(pin.get("cx"))
    if row["title"] in {"吊杆伸长与刚杆转动", "内铰传力与隔离体", "节点平衡与拉杆选型", "隔离横杆求斜索拉力"}:
        pins = image.findall(f".//{SVG}circle[@data-joint='pin']")
        assert len(pins) == 3
        if row["title"] in {"吊杆伸长与刚杆转动", "内铰传力与隔离体"}:
            assert sum(p.get("cx") == "430" for p in pins) == 2
            assert "铰接" in row["stem"]
        tested["linkages"] += 1


def main():
    tested = Counter()
    for row in json.loads(BANK.read_text(encoding="utf-8")):
        area, stem = row["area"], row["stem"]
        try:
            check_arrows_and_pins(row, tested)
            column = area == "压杆稳定" and "两端铰支" in stem
            if column or "简支" in stem or row["title"] in ("无载外伸段的位移", "多余支反力的位移协调"):
                rollers = diagram(row).findall(f".//{SVG}g[@data-support='roller']")
                assert len(rollers) == 1, f"Expected one roller support, found {len(rollers)}"
                tested["columns" if column else "beams"] += 1
            if area in ("轴力图", "扭矩图"):
                check_cut(row)
                tested["section cuts"] += 1
            if "矩形" in stem and area in ("弯曲应力", "截面几何", "偏心拉压", "组合变形"):
                check_section(row)
                tested["cross sections"] += 1
            if row["title"] in ("传动功率与扭矩", "由功率求扭转角"):
                check_drive(row)
                tested["drives"] += 1
            if row["title"] == "两端固定轴的扭矩分配":
                check_fixed_shaft(row)
                tested["fixed shafts"] += 1
            if area == "剪弯图":
                check_shear_moment(row)
                tested["shear and moment plots"] += 1
        except (AssertionError, KeyError, ValueError, OSError, ET.ParseError) as error:
            raise AssertionError(f"{row['id']} {row['title']}: {error}") from error
    # Six radial problems now show the circular section and its actual radius fraction.
    radial = [q for q in json.loads(BANK.read_text(encoding="utf-8")) if q["title"] == "圆轴内的切应力梯度"]
    assert len(radial) == 6 and all("ρ" in "".join(labels(diagram(q))) for q in radial)
    assert tested == {"torsion figures": 37, "torque arrows": 52, "axial arrows": 4,
                      "linkages": 27, "drives": 6, "fixed shafts": 1, "columns": 13, "beams": 26, "section cuts": 17,
                      "cross sections": 32, "shear and moment plots": 7}, tested
    print("Verified exercise SVGs:", dict(tested))


if __name__ == "__main__":
    main()
