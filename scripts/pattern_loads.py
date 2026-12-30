"""Student-facing statics and torsion diagrams, using the finished question stem."""
from html import escape
from math import cos, radians, sin, tan
import re


INK = "#204956"
DIM = "#436578"
GREEN = "#087967"
LOAD = "#e57135"
NUMBER = r"\d+(?:\.\d+)?"


def value(stem, prefix):
    match = re.search(prefix + rf"\s*({NUMBER})", stem)
    if not match:
        raise ValueError(f"Missing {prefix!r} in {stem}")
    return float(match[1])


def parameter(stem, name):
    return value(stem, rf"\b{name}\s*=")


def text(x, y, caption, size=18, anchor="middle", color=INK):
    caption = escape(caption)
    if re.match(r"^[A-Za-z](?:$| =)", caption):
        caption = f'<tspan font-style="italic">{caption[0]}</tspan>{caption[1:]}'
    return (f'<text x="{x:g}" y="{y:g}" font-size="{size}" text-anchor="{anchor}" '
            f'fill="{color}" stroke="none">{caption}</text>')


def line(kind, a, b, c, d, extra=""):
    return f'<path class="{kind}" d="M{a:g} {b:g}L{c:g} {d:g}" {extra}/>'


def arrow(name, x, y, u, v, reaction=False):
    color, tip = (GREEN, "reaction") if reaction else (LOAD, "arr")
    return line(name, x, y, u, v, f'stroke="{color}" marker-end="url(#{tip})"')


REACTION_TIP = (f'<defs><marker id="reaction" viewBox="0 0 10 10" refX="10" refY="5" '
                f'markerWidth="6" markerHeight="6" orient="auto">'
                f'<path d="M0 0L10 5L0 10Z" fill="{GREEN}" stroke="none"/></marker></defs>')
GUIDE = f'stroke="{DIM}" stroke-width="1.5" stroke-dasharray="6 4"'


def pin(x, y):
    return f'<circle data-joint="pin" cx="{x:g}" cy="{y:g}" r="6.5" fill="white"/>'


def support(x, y, ceiling=False):
    name, h, hatch = ("ceiling-pin", -19, -7) if ceiling else ("pin", 26, 7)
    base = y + h
    shading = "".join(f'M{x+i:g} {base:g}l{-hatch} {hatch}' for i in range(-16, 17, 8))
    return (f'<g data-support="{name}"><path fill="#d4f2e9" d="M{x:g} {y:g}l-15 {h}h30Z"/>'
            f'<path d="M{x-23:g} {base:g}h46{shading}"/>{pin(x, y)}</g>')


def span(symbol, start, end, y, length):
    arrows = f'M{start:g} {y:g}l10 -3v6Z M{end:g} {y:g}l-10 -3v6Z'
    return (line(symbol, start, y, end, y)
            + f'<path fill="{DIM}" stroke="none" d="{arrows}"/>'
            + text((start + end) / 2, y - 9, f"{symbol} = {length:g} m", 17))


def dimensions(o, p, end, y, c, s, hinged):
    # These are both distances from O. Only the shaft uses chained dimensions.
    near, far = (y + 68, y + 112) if hinged else (y + 45, y + 87)
    return (f'<g stroke="{DIM}" stroke-width="1.25">'
            f'<path d="M{o} {y+(38 if hinged else 12)}V{far+6}'
            f'M{p:g} {y+12}V{near+6}M{end} {y+12}V{far+6}"/>'
            + span("c", o, p, near, c) + span("s", o, end, far, s) + '</g>')


def cable(end, y, angle):
    # Show the angle at K so the reference and arc stay clear of P and of the beam.
    a = radians(angle)
    top = 44
    dx = (y - top) / tan(a)
    k = end - dx
    r = 49
    return (REACTION_TIP + line("cable", end, y, k, top) + support(k, top, True)
            + text(k - 18, top + 7, "K", anchor="end")
            + line("horizontal", k + 10, top, k + 166, top, GUIDE)
            + text(k + 139, top - 10, "水平", 16, color=DIM)
            + f'<path class="angle" stroke="{DIM}" stroke-width="1.6" '
              f'd="M{k+r:g} {top}A{r} {r} 0 0 1 {k+r*cos(a):g} {top+r*sin(a):g}"/>'
            + text(k + 86*cos(a/2), top + 86*sin(a/2) + 6, f"{angle:g}°")
            + arrow("T", end, y, end - 0.39*dx, y - 0.39*(y-top), True)
            + text(end - 0.32*dx + 17, y - 0.32*(y-top) - 3, "T", 20, color=GREEN)
            + pin(end, y))


def vertical_link(end, y, stem, s, width):
    if re.search(r"\bH\s*=", stem):
        h = parameter(stem, "H")
        top = y - width * h / (1000*s)  # convert mm to the beam's scale in m
        x = end + 33
        label = (f'<g stroke="{DIM}" stroke-width="1.25">'
                 f'<path d="M{end+11} {top:g}H{x+6}M{end+11} {y}H{x+6}"/>'
                 + line("H", x, top, x, y)
                 + f'<path d="M{x} {top:g}l-3 9h6Z M{x} {y}l-3 -9h6Z" fill="{DIM}" stroke="none"/>'
                 + text(x - 3, top - 15, f"H = {h:g} mm", 16, "start") + '</g>')
        description = f"长 {h:g} mm 的竖直吊杆"
    else:
        top = 42
        label = text(end + 21, top + 6, "K", anchor="start")
        description = "上端固定铰接于 K 的竖直轻杆"
    body = (f'<rect class="link" x="{end-5}" y="{top:g}" width="10" height="{y-top:g}" '
            f'fill="#bce9df"/>' + support(end, top, True) + pin(end, y) + label)
    return body, description


def beam(stem, title):
    c, s = parameter(stem, "c"), parameter(stem, "s")
    hinged = "导轨" not in stem
    inclined = title == "隔离横杆求斜索拉力"
    if hinged:
        o, end, y, height = (90, 430, 178, 310) if inclined else (90, 430, 126, 260)
        force = value(stem, r"向下(?:力|的)")
    else:
        o, end, y, height = 75, 481, 104, 210
        force = parameter(stem, "P")
    p = o + (end-o) * c / s
    body = (f'<rect class="beam" x="{o}" y="{y-6}" width="{end-o}" height="12" fill="#bce9df"/>'
            + text(o - 26, y + 6, "O", 20) + dimensions(o, p, end, y, c, s, hinged))
    force_top = y - 68
    if hinged:
        body += support(o, y)
        if inclined:
            angle = value(stem, "夹角")
            body += cable(end, y, angle)
            description = f"锚固于左上方 K、与水平成 {angle:g}° 的斜索，索力沿索指向 K"
            force_top = y - min(80, (end-p)*tan(radians(angle)) - 17)
        else:
            link, description = vertical_link(end, y, stem, s, end-o)
            body += link
        alt = (f"横杆左端铰支于 O，距 O 为 {c:g} m 处受向下力 {force:g} kN。"
               f"距 O 为 {s:g} m 的右端连接{description}")
    else:
        q = parameter(stem, "Q")
        body += (f'<circle cx="{o}" cy="{y}" r="3" fill="{INK}"/>'
                 + arrow("Q", end, force_top, end, y-8)
                 + text(end, force_top-10, f"Q = {q:g} kN"))
        alt = f"导轨上距左端 O 分别为 {c:g} m 和 {s:g} m 处有向下力 P = {force:g} kN 和 Q = {q:g} kN"
    body += arrow("P", p, force_top, p, y-8)
    body += (text(p-10, force_top+7, f"P = {force:g} kN", anchor="end")
             if inclined else text(p, force_top-10, f"P = {force:g} kN"))
    return body, alt, height


def torsion(stem):
    c, s = parameter(stem, "c"), parameter(stem, "s")
    cut = 80 + 380*c/(c+s)
    first, last = map(float, re.findall(rf"[+-]{NUMBER}", stem.replace("−", "-")))
    wall = "".join(f"M80 {i}l-11 9" for i in range(60, 151, 12))
    body = (f'<g data-cut="{cut:g}"><path d="M80 58V154{wall}"/>'
            '<rect x="80" y="93" width="380" height="18" fill="#bce9df"/>'
            f'<path class="cut" d="M{cut:g} 86V118"/>'
            '<path class="axis" d="M80 102H516" marker-end="url(#axis-tip)" '
            'stroke-width="1.65" stroke-dasharray="16 4 3 4"/>')
    # In the view looking from +x towards the wall a positive torque is CCW.
    for x, moment in ((cut, first), (460, last)):
        sweep, name, start, finish = (0, "ccw", 134, 70) if moment > 0 else (1, "cw", 70, 134)
        body += (f'<path class="torque" d="M{x:g} {start}A32 32 0 0 {sweep} {x:g} {finish}" '
                 f'stroke="{LOAD}" pathLength="100" stroke-dasharray="95 6" marker-end="url(#{name})"/>'
                 + text(x-1, 48, f"{moment:+g}", 20, "end"))
    for x in (cut, 460):
        body += text(x+4, 48, "N·m", 17, "start")
    body += (text(47, 108, "O") + text(536, 108, "+x", 19)
             + f'<g stroke="{DIM}" stroke-width="1.25"><path d="M80 158V187M{cut:g} 141V187M460 141V187"/>'
             + span("c", 80, cut, 181, c) + span("s", cut, 460, 181, s) + '</g>'
             + line("view", 475, 215, 390, 215, 'marker-end="url(#axis-tip)" stroke-width="2"')
             + text(111, 221, "从右端向左观察，逆时针为正", 18, "start")
             + text(280, 251, "按右手螺旋规则，正扭矩矢量沿 +x", 17, color=DIM) + '</g>')
    alt = (f"左端固定，+x 向右。两段长 {c:g} m、{s:g} m，分界和右端的外扭矩依次为 "
           f"{first:+g}、{last:+g} N·m。按右手规则，从右端向左看逆时针为正")
    return body, alt, 270


def particle(stem):
    angle = value(stem, "倾斜")
    weight = value(stem, "重")
    a = radians(angle)
    u, v = cos(a), sin(a)
    x, y = 268, 140
    # Equal scales for the three forces, so their vector sum vanishes.
    dy = 94
    dx = dy*tan(a)
    r = 52
    body = (REACTION_TIP
            + line("vertical", x, y, x, 17, GUIDE)
            + line("tangent", x-86*u, y+86*v, x+115*u, y-115*v, GUIDE)
            + text(x+115*u+10, y-115*v+5, "斜面方向", 17, "start", DIM)
            + f'<path class="right-angle" stroke-width="1.5" d="M{x+17*u:g} {y-17*v:g}'
              f'l{-17*v:g} {-17*u:g}l{-17*u:g} {17*v:g}"/>'
            + f'<path class="angle" stroke="{DIM}" stroke-width="1.6" '
              f'd="M{x} {y-r}A{r} {r} 0 0 0 {x-r*v:g} {y-r*u:g}"/>'
            + text(x-86*sin(a/2), y-86*cos(a/2)+5, f"{angle:g}°", 17)
            + arrow("P", x, y, x+dx, y) + text(x+dx+14, y+6, "P", 20, "start")
            + arrow("G", x, y, x, y+dy) + text(x+14, y+dy, f"G = {weight:g} N", 18, "start")
            + arrow("R", x, y, x-dx, y-dy, True) + text(x-dx-12, y-dy+6, "R", 20, "end", GREEN)
            + f'<circle class="particle" cx="{x}" cy="{y}" r="4" fill="{INK}"/>')
    alt = (f"质点受水平向右的推力 P、竖直向下的重力 G = {weight:g} N 和垂直于光滑斜面的支持力 R。"
           f"R 指向左上方，与竖直向上方向成 {angle:g}°")
    return body, alt, 262


def make(row, solution=False):
    title, stem = row["title"], row["stem"]
    if solution:
        return particle(stem) if title == "光滑接触的法向约束" else None
    if title == "截面法与分段扭矩":
        return torsion(stem)
    if title in {"隔离横杆求斜索拉力", "平行力的等效作用线", "移至基准点的附加力偶",
                 "吊杆伸长与刚杆转动", "内铰传力与隔离体"}:
        return beam(stem, title)
    return None
