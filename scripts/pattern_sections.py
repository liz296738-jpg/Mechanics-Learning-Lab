"""Dimensioned SVG details for the compulsory exercises, built from each final stem."""

from html import escape
from math import sqrt
import re


INK, DIM, MINT = "#204956", "#426574", "#c9efe6"
GREEN, LOAD, RUST = "#087664", "#e57135", "#af421c"
NUMBER = r"([+-]?\d+(?:\.\d+)?)"


def _value(stem, before, after=""):
    match = re.search(before + r"\s*" + NUMBER + r"\s*" + after, stem)
    if not match:
        raise ValueError(f"Missing {before} ... {after} in {stem}")
    return float(match[1])


def _parameter(stem, name):
    return _value(stem, rf"\b{name}\s*=")


def _text(x, y, value, anchor="middle", color=INK, size=19):
    # Keep variables italic, units and numbers upright. The two bending
    # moments need actual subscripts, including z (no Unicode subscript z).
    def variable(match):
        name, subscript = match.groups()
        if name in ("mm", "m", "kN", "N", "MPa"):
            return name
        result = f'<tspan font-style="italic">{name}</tspan>'
        if subscript:
            result += (f'<tspan font-size="75%" font-style="italic" '
                       f'baseline-shift="sub">{subscript}</tspan>')
        return result

    chars = re.sub(r"([A-Za-zγδρτ]+)(?:_([cyz]))?", variable, escape(value))
    return (f'<text x="{x:g}" y="{y:g}" text-anchor="{anchor}" font-size="{size}" '
            f'fill="{color}" stroke="none">{chars}</text>')


def _line(x1, y1, x2, y2, color=DIM, width=1.5, extra=""):
    return (f'<path d="M{x1:g} {y1:g}L{x2:g} {y2:g}" stroke="{color}" '
            f'stroke-width="{width}" {extra}/>')


def _load(x1, y1, x2, y2):
    return _line(x1, y1, x2, y2, LOAD, 2.8, 'marker-end="url(#arr)"')


def _rect(name, x, y, w, h, fill=MINT):
    return (f'<rect class="{name}" x="{x:g}" y="{y:g}" width="{w:g}" '
            f'height="{h:g}" fill="{fill}"/>')


def _point(name, x, y, color=INK):
    return (f'<circle class="{name}" cx="{x:g}" cy="{y:g}" r="4.6" '
            f'fill="{color}" stroke="white" stroke-width="1.1"/>')


def _dimension(name, x1, y1, x2, y2):
    return _line(x1, y1, x2, y2, extra=f'data-dim="{name}" '
                 'marker-start="url(#dim-tip)" marker-end="url(#dim-tip)"')


def _width(name, left, right, edge, y, label):
    sign = 1 if y > edge else -1
    return ("".join(_line(x, edge + 4*sign, x, y + 6*sign) for x in (left, right))
            + _dimension(name, left, y, right, y)
            + _text((left + right)/2, y + (24 if sign > 0 else -10), label))


def _axis(x1, y, x2, name="z", color=INK):
    return _line(x1, y, x2, y, color, 2,
                 f'data-axis="{name}" stroke-dasharray="14 4 3 4"')


def _rectangle(stem):
    b, h = _parameter(stem, "b"), _parameter(stem, "h")
    cx, top, cy, base = 264, 62, 152, 242
    left, right = cx - 90*b/h, cx + 90*b/h
    body = (_rect("section", left, top, right-left, base-top)
            + _width("b", left, right, top, 40, f"b = {b:g} mm")
            + _line(154, top, left-4, top) + _line(154, base, left-4, base)
            + _dimension("h", 160, top, 160, base)
            + _text(148, cy+6, f"h = {h:g} mm", "end")
            + _axis(185, cy, 391))
    if "底边轴" in stem:
        body += (_point("centroid", cx, cy) + _text(cx-14, cy-10, "C")
                 + _axis(185, base, 391, "z-prime", GREEN)
                 + _text(403, cy+6, "形心轴 z", "start")
                 + _text(403, base+6, "底边轴 z′", "start", GREEN)
                 + _dimension("h/2", 350, cy, 350, base)
                 + _text(362, (cy+base)/2+6, "h/2", "start"))
        alt = f"宽 {b:g} mm、高 {h:g} mm 的矩形，水平形心轴 z 到底边轴 z′ 的垂距为 h/2"
    else:
        direction = re.search(r"中性轴([上下])方", stem)[1]
        offset = _value(stem, f"中性轴{direction}方", "mm")
        if not 0 < offset <= h/2:
            raise ValueError(f"Point outside section: {stem}")
        y = cy + (1 if direction == "下" else -1)*offset*(base-top)/h
        body += (_text(403, cy+6, "中性轴 z", "start")
                 + _text(344, top+6, "上缘", "start")
                 + _text(344, base+6, "下缘", "start")
                 + _line(cx, y, 356, y) + _point("sample", cx, y, RUST)
                 + _text(cx-13, y+6, "A", "end", RUST)
                 + _dimension("offset", 350, min(cy, y), 350, max(cy, y))
                 + _text(361, (cy+y)/2+6, f"{offset:g} mm", "start"))
        alt = f"矩形截面宽 {b:g} mm、高 {h:g} mm，计算点 A 在水平中性轴 z {direction}方 {offset:g} mm"
    return body, alt, 266


def _radial(stem):
    d, torque = _parameter(stem, "d"), _parameter(stem, "T")
    ratio = _value(stem, "半径的", "倍")
    if not 0 < ratio <= 1:
        raise ValueError(f"Point outside solid shaft: {stem}")
    cx, cy, radius = 226, 121, 96
    edge, point = cx + radius, cx + radius*ratio
    diag, arc = radius/sqrt(2), radius-13
    arc_radius = round(arc*sqrt(2), 2)
    rho = "ρ = R" if ratio == 1 else f"ρ = {ratio:g} R"
    body = (f'<circle class="section" cx="{cx}" cy="{cy}" r="{radius}" fill="{MINT}"/>'
            f'<path d="M{cx-arc} {cy+arc}A{arc_radius} {arc_radius} 0 0 1 {cx-arc} {cy-arc}" '
            f'stroke="{LOAD}" stroke-width="2.8" marker-end="url(#arr)"/>'
            + _text(84, cy+7, "T", color=RUST, size=22)
            + _line(cx, cy, edge, cy) + _line(cx, cy, point, cy, GREEN, 3.4)
            + _line(cx, cy, cx-diag, cy-diag, extra='data-dim="R" marker-end="url(#dim-tip)"')
            + _text(cx-20, cy-43, "R")
            + _width("rho", cx, point, cy, 236, "ρ")
            + _point("center", cx, cy) + _text(cx-11, cy+13, "O", "end")
            + _point("sample", point, cy, RUST)
            + _text(point + (15 if ratio == 1 else 0), cy-13, "A", color=RUST)
            + _text(380, cy-35, f"d = {d:g} mm", "start")
            + _text(380, cy+6, f"T = {torque:g} N·m", "start")
            + _text(380, cy+47, rho, "start", GREEN, 21))
    return body, (f"实心圆轴端面，直径 {d:g} mm，扭矩大小 {torque:g} N·m。"
                  f"从圆心 O 沿半径量至计算点 A，{rho}"), 274


def _pin(stem):
    d = _parameter(stem, "d")
    h = _value(stem, r"中板厚(?:度)?(?:\s*h\s*=)?", "mm")
    force = _value(stem, r"传递(?:\s*P\s*=)?", "kN")
    # View through the pin axis. The h by d overlap is shown as a separate
    # orthogonal projection, normal to the force, at the same drawing scale.
    cy, left, right, outer = 147, 201, 291, 39
    thickness = (right-left)*h/d
    top, base = cy-thickness/2, cy+thickness/2
    pin_top, pin_base = top-outer-12, base+outer+12
    body = (_rect("outer", 98, top-outer, 246, outer)
            + _rect("outer", 98, base, 246, outer)
            + _rect("middle", 148, top, 293, thickness, "#f9e8c1")
            + _rect("pin", left, pin_top, right-left, pin_base-pin_top, "#e3ebef")
            + _width("d", left, right, pin_top, 40, f"d = {d:g} mm")
            + _dimension("h", 363, top, 363, base)
            + _text(372, cy+6, f"h = {h:g}", "start", size=17)
            + _text(130, top-outer/2+6, "外板", size=17)
            + _text(130, base+outer/2+6, "外板", size=17)
            + _text(326, cy+6, "中板", size=17)
            + _text(246, cy+6, "销钉", size=17)
            + _load(442, cy, 537, cy) + _text(489, cy-16, f"P = {force:g} kN", color=RUST, size=17)
            + _text(462, 34, "尺寸单位 mm", size=16))
    for i, (seam, sign) in enumerate(((top, -1), (base, 1)), 1):
        y = seam + sign*outer/2
        body += (_load(97, y, 23, y)
                 + _text(57, y + (-13 if sign < 0 else 26), "P/2", color=RUST)
                 + _line(left, seam, right, seam, RUST, 3.4,
                         f'data-plane="{i}" stroke-dasharray="11 5"'))
    projection_top, projection_base = 261-thickness/2, 261+thickness/2
    body += (_line(74, 268, 149, 268, RUST, 3.4, 'stroke-dasharray="11 5"')
             + _text(162, 274, "两处剪切面", "start", RUST)
             + _rect("bearing", 356, projection_top, right-left, thickness, "#f9e8c1")
             + _width("bearing-width", 356, 446, projection_top, 217, "d")
             + _line(450, projection_top, 474, projection_top)
             + _line(450, projection_base, 474, projection_base)
             + _dimension("bearing-height", 468, projection_top, 468, projection_base)
             + _text(480, 267, "h", "start")
             + _text(401, 321, "中板挤压投影", size=18))
    alt = (f"销钉直径 {d:g} mm，中板厚 {h:g} mm，向右受拉 P = {force:g} kN，"
           "两外板各受向左拉力 P/2。虚线标出两个剪切面，右下为垂直于力的中板挤压投影")
    return body, alt, 342


def _spring(stem):
    force, limit = _value(stem, "", "kN"), _value(stem, "", "mm")
    zigzag = "".join(f"L{132 + i*18} {76 if i%2 == 0 else 130}" for i in range(12))
    body = (_line(76, 52, 76, 154, INK, 3)
            + "".join(_line(76, y, 63, y+10, INK, 2) for y in range(53, 154, 11))
            + f'<path class="spring" d="M76 103H123{zigzag}L339 103H401"/>'
            + _text(231, 48, "等效轴向刚度 k")
            + _point("end", 401, 103) + _load(405, 103, 526, 103)
            + _text(467, 79, f"P = {force:g} kN", color=RUST)
            + _line(339, 111, 339, 171, extra='stroke-dasharray="5 4"')
            + _line(401, 111, 401, 171) + _dimension("delta", 339, 165, 401, 165)
            + _text(325, 171, "加载前端点", "end", size=17)
            + _text(370, 192, f"δ ≤ {limit:g} mm", color=GREEN))
    return body, (f"左端固定，等效轴向刚度为 k。右端受拉力 {force:g} kN，"
                  f"向右位移 δ 不超过 {limit:g} mm"), 210


def _shear(stem):
    tau = _value(stem, "", "MPa")
    # Positive xy shear: on +x the traction points up, and on +y right.
    # Measure the +45° principal direction from a separate horizontal ray.
    arc_x, arc_y = 148 + 65/sqrt(2), 248 - 65/sqrt(2)
    body = (_rect("element", 148, 64, 184, 184)
            + _load(170, 46, 310, 46) + _load(350, 226, 350, 86)
            + _load(310, 266, 170, 266) + _load(130, 86, 130, 226)
            + _text(240, 31, "τ", size=21, color=RUST)
            + _text(368, 163, "τ", size=21, color=RUST)
            + _text(240, 292, "τ", size=21, color=RUST)
            + _text(115, 163, f"τ = {tau:g} MPa", "end", RUST, 18)
            + _line(148, 248, 395, 248, INK, 2.2, 'class="generator" marker-end="url(#axis-tip)"')
            + _text(407, 254, "母线正向", "start")
            + _line(148, 248, 361, 35, GREEN, 3, 'class="principal" marker-end="url(#tension-tip)"')
            + _text(373, 41, "拉伸主方向", "start", GREEN)
            + f'<path class="angle" d="M213 248A65 65 0 0 0 {arc_x:g} {arc_y:g}" '
              f'stroke="{GREEN}" stroke-width="2"/>'
            + _text(235, 218, "45°", color=GREEN))
    return body, ("纯剪切微元的上、右、下、左面分别受向右、上、左、下的切应力。"
                  "由水平向右的母线正向逆时针转 45° 得拉伸主方向"), 306


def _weight(stem):
    length, gamma = _value(stem, "", r"m\b"), _value(stem, "", "kN")
    body = (_rect("rod", 229, 40, 58, 216)
            + _line(186, 40, 330, 40, INK, 3)
            + "".join(_line(x, 40, x+12, 28, INK, 2) for x in range(188, 328, 12))
            + "".join(_load(258, y, 258, y+24) for y in range(46, 256, 36))
            + _line(168, 256, 168, 60, INK, 2, 'data-axis="x" marker-end="url(#axis-tip)"')
            + _text(147, 70, "x", size=21)
            + _line(168, 256, 225, 256, extra='stroke-dasharray="6 4"')
            + _point("origin", 168, 256) + _text(147, 263, "O")
            + _line(333, 40, 361, 40) + _line(291, 256, 361, 256)
            + _dimension("c", 355, 40, 355, 256)
            + _text(369, 154, f"c = {length:g} m", "start")
            + _text(151, 133, "q = γA", "end", RUST, 21)
            + _text(151, 166, f"γ = {gamma:g} kN/m³", "end", size=17)
            + _text(258, 290, "自由端无附加载荷", size=18))
    return body, ("上端固定，向下的自重沿全长分布，q = γA。"
                  f"杆长 c = {length:g} m，坐标 x 从无附加载荷的下端向上量"), 310


def _tee(stem):
    b, t, h, w = map(float, re.findall(NUMBER + r"\s*mm", stem)[:4])
    # The web depth excludes the flange. Use mm throughout, with y=0 on
    # the bottom edge, and apply a single scale after locating the centroid.
    y_c = (w*h*h/2 + b*t*(h+t/2))/(w*h + b*t)
    scale = min(276/b, 210/(t+h))
    cx, top = 264, 62
    junction, base = top + t*scale, top + (t+h)*scale
    cy = base - y_c*scale
    left, right = cx - b*scale/2, cx + b*scale/2
    web_l, web_r = cx - w*scale/2, cx + w*scale/2
    body = (_rect("flange", left, top, b*scale, t*scale)
            + _rect("web", web_l, junction, w*scale, h*scale)
            + _width("flange-width", left, right, top, 40, f"{b:g}")
            + _width("web-width", web_l, web_r, base, base+24, f"{w:g}")
            + "".join(_line(right+4, y, 448, y) for y in (top, junction))
            + _line(web_r+4, base, 448, base)
            + _dimension("flange-depth", 442, top, 442, junction)
            + _text(453, (top+junction)/2+6, f"{t:g}", "start")
            + _dimension("web-depth", 442, junction, 442, base)
            + _text(453, (junction+base)/2+6, f"{h:g}", "start")
            + _axis(98, cy, 356) + _text(367, cy+6, "z", "start")
            + _point("centroid", cx, cy) + _text(web_r+12, cy-8, "C", "start")
            + _line(98, base, web_l-4, base)
            + _dimension("centroid", 108, cy, 108, base)
            + _text(95, (base+cy)/2+6, "y_c", "end", size=21)
            + _text(140, base+25, "基准 y = 0", size=17)
            + _text(482, 30, "单位 mm", size=17))
    return body, (f"T 形截面的上翼缘宽 {b:g} mm、厚 {t:g} mm，居中腹板净高 {h:g} mm、"
                  f"厚 {w:g} mm。以下缘为基准，量至水平形心轴 z 的高度为 y_c"), 340


def _biaxial(stem):
    b, h = _parameter(stem, "b"), _parameter(stem, "h")
    mz, my = _parameter(stem, "M_z"), _parameter(stem, "M_y")
    if min(mz, my) <= 0:
        raise ValueError("This drawing requires both moments on the positive axes")
    cx, cy, top, base = 264, 158, 82, 234
    left, right = cx-76*b/h, cx+76*b/h
    # +x faces the viewer, so +y up requires +z to the left. A double
    # arrow represents a moment vector, not a transverse force.
    body = (_rect("section", left, top, right-left, base-top)
            + _width("b", left, right, base, 268, f"b = {b:g} mm")
            + _line(right+4, top, 408, top) + _line(right+4, base, 408, base)
            + _dimension("h", 402, top, 402, base)
            + _text(414, cy+6, f"h = {h:g} mm", "start")
            + _line(cx, base+13, cx, 16, INK, 1.8, 'data-axis="y" marker-end="url(#axis-tip)"')
            + _text(cx-13, 28, "+y", "end")
            + _line(353, cy, 87, cy, INK, 1.8, 'data-axis="z" marker-end="url(#axis-tip)"')
            + _text(74, cy+6, "+z", "end")
            + _line(cx, cy-12, cx, 46, LOAD, 3.6, 'data-moment="y" marker-end="url(#moment-tip)"')
            + _text(cx+18, 45, f"M_y = +{my:g} kN·m", "start", RUST)
            + _line(cx-12, cy, 131, cy, LOAD, 3.6, 'data-moment="z" marker-end="url(#moment-tip)"')
            + _text(left-13, cy-18, f"M_z = +{mz:g} kN·m", "end", RUST)
            + f'<circle class="normal" cx="{cx}" cy="{cy}" r="10" fill="white"/>'
            + _point("outward", cx, cy)
            + _line(cx-8, cy+8, 191, 211) + _text(185, 218, "+x 向外", "end")
            + _text(280, 319, "双箭头表示弯矩矢量，正向按右手定则", size=17))
    return body, (f"正 x 截面朝向读者，正 y 向上，正 z 向左。按右手定则，"
                  f"沿正 y 和正 z 的弯矩矢量分别为 {my:g} 和 {mz:g} kN·m"), 328


_DRAW = {
    "平行移轴": _rectangle,
    "中性轴与线性分布": _rectangle,
    "圆轴内的切应力梯度": _radial,
    "销钉双剪": _pin,
    "双剪与挤压的比较": _pin,
    "中板的承压投影面积": _pin,
    "轴向刚度与位移限制": _spring,
    "扭转表面的斜向应变": _shear,
    "自重引起的轴向伸长": _weight,
    "非对称截面的控制边缘": _tee,
    "双向弯曲角点校核": _biaxial,
}


def make(row):
    draw = _DRAW.get(row["title"])
    if draw is None:
        return None
    body, alt, height = draw(row["stem"].replace("$", "").replace("−", "-"))
    markers = ""
    for name, w, h, color, shape in (
        ("dim-tip", 9, 7, DIM, "M0 0L9 3.5L0 7Z"),
        ("tension-tip", 14, 12, GREEN, "M0 0L14 6L0 12Z"),
        ("moment-tip", 26, 14, LOAD, "M0 0L13 7L0 14ZM13 0L26 7L13 14Z"),
    ):
        if f"url(#{name})" in body:
            markers += (f'<marker id="{name}" markerUnits="userSpaceOnUse" '
                        f'markerWidth="{w}" markerHeight="{h}" refX="{w}" refY="{h/2:g}" '
                        f'orient="auto-start-reverse"><path d="{shape}" fill="{color}" '
                        'stroke="none"/></marker>')
    return (f"<defs>{markers}</defs>" if markers else "") + body, alt, height
