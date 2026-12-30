"""Independent checks on the numbers in the rendered exercise bank. Python 3.11+."""
from collections import Counter
from copy import deepcopy
import json
from math import pi, sin, cos, hypot, degrees, radians, sqrt, isclose
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "src/modules/content/patterns"
BANK = json.loads((DATA / "bank.json").read_text(encoding="utf-8"))
DRAWINGS = json.loads((DATA / "drawings.json").read_text(encoding="utf-8"))


def numbers(text):
    # Exclude dimensions in superscripts while keeping signed decimal loads.
    return [float(n) for n in re.findall(r"[+-]?\d+(?:\.\d+)?", text.replace("−", "-"))]


def polar(d):
    return pi * (d / 2) ** 4 / 2


def torque(power, rpm):
    return 1000 * power / (rpm / 60 * 2 * pi)


def yield_equivalent(a, b, c, nu, theory):
    assert a >= b >= c
    return [a, a - nu * (b + c), a - c,
            sqrt(((a-b)**2 + (b-c)**2 + (c-a)**2)/2)][int(theory)-1]


def t_stress(width, flange, web, thickness, moment):
    # Compute I about the bottom then transfer it to the area centroid.
    height = flange + web
    area = width*flange + web*thickness
    center = (width*(height**2-web**2) + thickness*web**2) / (2*area)
    base = (width*(height**3-web**3) + thickness*web**3)/3
    return moment * 1e6 * max(center, height-center) / (base - area*center**2)


# Input arguments follow the sequence of measurements in each question.
RULES = {
    "不同半径处的切应力": ("", lambda fraction: (fraction, 1)),
    "两端固定轴的扭矩分配": ("N·m", lambda c,s,T: T*(1/c)/(1/c+1/s)),
    "中性轴与线性分布": ("MPa", lambda b,h,M,y: M*1e6*y/(b*h**3/12)),
    "中板的承压投影面积": ("MPa", lambda d,F,t: F*1000/(d*t)),
    "主应力与失效准则": ("MPa", yield_equivalent),
    "从载荷到内力图": (("kN","kN·m"), lambda L,q: (L*q/2, L*q/2*L/4)),
    "传动功率与扭矩": ("N·m", torque),
    "光滑接触的法向约束": ("N", lambda angle,G: G/cos(radians(angle))),
    "内铰传力与隔离体": ("kN", lambda L,a,F: F*(L-a)/L),
    "分段变形的累加": ("mm", lambda L,A,B,F,E: F*L/E*(1/A+1/B)),
    "剪力图的斜率和面积": ("kN·m", lambda L,q: (L/2)**2*q/2),
    "力矩的垂直分量": ("N·m", lambda L,P,angle: L*P*sin(radians(angle))),
    "单载荷下的内力图": (("kN","kN·m"), lambda P,a,b: (P*b/(a+b),-P*a/(a+b),P*a*b/(a+b))),
    "双剪与挤压的比较": ("MPa", lambda d,F,t: (500*F/(pi*(d/2)**2),1000*F/(d*t))),
    "双向弯曲角点校核": ("MPa", lambda b,h,M,N: 6e6*(M/h+N/b)/(b*h)),
    "各向同性材料的弹性常数": ("GPa", lambda E,nu: E/(2+2*nu)),
    "合力偶的方向与大小": ("N·m", lambda a,b: a-b),
    "合力的两个正交分量": ("N", hypot),
    "吊杆伸长与刚杆转动": ("mm", lambda L,H,A,E,a,P: P*H/(E*A)*(a/L)**2),
    "固定端约束与热应力": ("MPa", lambda dt,E,alpha: dt*E*1000*alpha),
    "圆轴内的切应力梯度": ("MPa", lambda d,T,f: T*1000*(d/2*f)/polar(d)),
    "圆轴的强度储备": ("N·m", lambda d,tau: tau*polar(d)/(d/2)/1000),
    "多余支反力的位移协调": ("kN", lambda L,q: (q*L**4/8)/(L**3/3)),
    "工程应力与抗拉强度": ("MPa", lambda F,A,A0: 1000*F/A0),
    "平行力的等效作用线": ("m", lambda P,Q,c,s: c+(s-c)*Q/(P+Q)),
    "平行移轴": ("mm⁴", lambda b,h: b*h**3/12+b*h*(h/2)**2),
    "广义胡克定律": ("με", lambda a,b,E,nu: abs(nu*(a+b)/E)*1000),
    "应力圆的半径": ("MPa", lambda x,y,v: hypot(x-y,2*v)/2),
    "强度和转角双重限制": ("N·m", lambda d,c,G,t,A: polar(d)*min(2*t/d/1000,radians(A)*G/c)),
    "截面惯性半径": ("mm", lambda b,h: sqrt((b*h**3/12)/(b*h))),
    "截面核心与偏心限值": ("mm", lambda b,h,P: (h*b**3/12)/(b/2)/(b*h)),
    "截面法与分段扭矩": ("N·m", lambda c,s,m,n: (m+n,n)),
    "截面法与分段轴力": ("kN", lambda c,s,m,n: (m+n,n)),
    "扭转与弯曲的截面惯性矩": ("mm⁴", lambda I: 2*I),
    "扭转表面的斜向应变": ("με", lambda t,G,a: 500*t*sin(2*radians(a))/G),
    "拉伸试验的断面收缩率": ("%", lambda D,d: (D**2-d**2)*100/D**2),
    "拉扭组合的危险点": ("MPa", lambda d,P,T: hypot(1000*P/(pi*(d/2)**2),sqrt(3)*1000*T*d/2/polar(d))),
    "斜截面应力变换": ("MPa", lambda s,a: s*(1+cos(2*radians(a)))/2),
    "斜拉力的水平投影": ("N", lambda x,y,F: F*x/hypot(x,y)),
    "断后伸长率": ("%", lambda L,L1: (L1-L)/L*100),
    "无载外伸段的位移": ("mm", lambda L,P,s,EI: 1000*s*(L/2)*(P*L/4)/2/EI),
    "最大面内主应力": ("MPa", lambda x,y,t: (x+y+sqrt((x-y)**2+4*t**2))/2),
    "由功率求扭转角": ("°", lambda P,n,c,d,G: degrees(torque(P,n)*c/(G*polar(d)))),
    "由端载反求截面高度": ("mm", lambda L,P,b,s: sqrt(6*L*P*1e6/(b*s))),
    "矩形抗弯截面系数": ("mm³", lambda b,h: (b*h**3/12)/(h/2)),
    "矩形梁的中性轴切应力": ("MPa", lambda b,h,V: 1000*V*(b*h*h/8)/(b*h**3/12)/b),
    "移至基准点的附加力偶": ("kN·m", lambda P,Q,c,s: P*c+Q*s),
    "线应变与胡克定律": ("με", lambda L,S,E,P: P/(S*E)*1e6),
    "给定载荷的拉杆选型": ("mm²", lambda P,s,n: 1000*P*n/s),
    "自重引起的轴向伸长": ("mm", lambda L,w,E: L*L*w/(2000*E)),
    "节点平衡与拉杆选型": ("mm²", lambda angle,P,s: P*500/(sin(radians(angle))*s)),
    "许用应力与许可载荷": ("kN", lambda S,s,n: S*s/n/1000),
    "轴力与偏心弯矩叠加": ("MPa", lambda b,h,P,e: 1000*P/(b*h)+1000*P*e*(b/2)/(b**3*h/12)),
    "轴向伸长量": ("mm", lambda L,S,E,P: P*L/(S*E)),
    "轴向刚度与位移限制": ("kN/mm", lambda P,d: P/d),
    "轴段扭转变形": ("mrad", lambda d,L,T,G: T*L*1000/(G*polar(d))),
    "逆向求力偶臂": ("m", lambda F,M: M/F),
    "销钉双剪": ("MPa", lambda d,P,t: P*500/(pi*(d/2)**2)),
    "隔离横杆求斜索拉力": ("kN", lambda s,a,c,F: F*c/(s*sin(radians(a)))),
    "非对称截面的控制边缘": ("MPa", t_stress),
}


def solve(title, prompt):
    data = numbers(prompt)
    if title in RULES:
        unit, rule = RULES[title]
        return unit, rule(*data)
    if title in ("临界应力与适用区间", "屈曲方向与柔度", "弹性屈曲临界力", "稳定许可压力"):
        mu = 1 if "两端铰支" in prompt else 2
        if mu == 2:
            assert "一端固定另一端自由" in prompt
        if title == "临界应力与适用区间":
            L, r, E, prop = data
            value = 1000*E*(pi*r/(mu*L))**2
            assert value <= prop
            return "MPa", value
        if title == "屈曲方向与柔度":
            L, r1, r2 = data
            return "", max(mu*L/r1, mu*L/r2)
        L, E, I, *safety = data
        return "kN", E*I*(pi/(mu*L))**2 / (safety[0] if safety else 1)
    if title == "挠曲线与边界条件":
        L, EI, f = data
        # Integrate M(x)/EI (slope) or (L-x)M(x)/EI (deflection) with Simpson's rule.
        angle = "转角" in prompt
        def integrand(x):
            m = f*x*x/2 if "均布" in prompt else f*x
            return m/EI*(1 if angle else x)
        return "mrad" if angle else "mm", 1000*L*(4*integrand(L/2)+integrand(L))/6
    if title in ("正应力与切应力校核","由弯矩峰值校核强度"):
        L, b, h, f = data
        total = f*L if "均布" in prompt else f
        V = total/2
        M = V*L/2 - (f*(L/2)**2/2 if "均布" in prompt else 0)
        normal = M*1e6/(b*h**2/6)
        return "MPa", (normal, 1500*V/(b*h)) if "切应力" in title else normal
    raise ValueError(title)


def matches(text, expected):
    found = numbers(text)
    return len(found) == len(expected) and all(
        isclose(a,b,rel_tol=5.1e-5,abs_tol=1e-10) for a,b in zip(found,expected)
    )


# Check the direction of rounding separately from the tolerance for approximate answers.
MINIMUM = {"由端载反求截面高度", "给定载荷的拉杆选型", "节点平衡与拉杆选型", "轴向刚度与位移限制"}
MAXIMUM = {"圆轴的强度储备", "稳定许可压力", "强度和转角双重限制", "许用应力与许可载荷", "截面核心与偏心限值"}


def check_bounds(row, answer, exact):
    minimum = row["title"] in MINIMUM
    direction = 1 if minimum else -1
    if row["type"] != "single":
        assert (numbers(answer)[0] - exact) * direction >= -1e-9, (answer, exact)
    step = re.search(r"若按 0\.01 ([^，]+) 分档，(至少取|至多取) \$([0-9.]+)\$ \1", row["explanation"])
    assert step and step[2] == ("至少取" if minimum else "至多取"), row["explanation"]
    selected = float(step[3])
    assert abs(selected * 100 - round(selected * 100)) < 1e-7
    assert -1e-9 <= (selected - exact) * direction < 0.01 - 1e-9, (exact, selected)


def check(row):
    kind, ident = row["type"], row["id"]
    stem, _, claim = row["stem"].partition(" 有同学")
    unit, expected = solve(row["title"], stem)
    expected = expected if isinstance(expected, tuple) else (expected,)
    units = unit if isinstance(unit,tuple) else (unit,)
    answer, = row["answer"]
    if kind == "single":
        indices = [i for i, opt in enumerate(row["options"]) if matches(opt, expected)]
        assert indices == [ord(answer)-65], (expected, row["options"], answer)
        answer = row["options"][indices[0]]
    elif kind == "boolean":
        assert claim
        assert answer == ("A" if matches(claim, expected) else "B"), (expected, claim)
        answer = row["explanation"].split("**结果**")[-1].split("**易错点**")[0]
    assert matches(answer, expected), (expected, answer)
    # Do not let kN match N, or mm² match mm. Check all choices, too.
    result = row["explanation"].split("**结果**")[-1].split("**易错点**")[0]
    assert matches(result, expected), (result, expected)
    for text in [answer, result] + (row["options"] if kind == "single" else []):
        for u in units:
            if u:
                assert re.search(r"(?<![A-Za-z·/])" + re.escape(u) +
                                 r"(?![A-Za-z·/²³⁴])", text), (u, text)
    detail, result = row["explanation"].split("**结果**")
    assert "#" not in detail and "0.70711" not in detail and "0.86603" not in detail
    if r"\approx" in detail:
        assert "以下计算使用未舍入数值" in detail
    if row["title"] == "吊杆伸长与刚杆转动":
        assert all(t in detail for t in ("200000", "N/mm²", "乘 1000", "NH/(EA)", r"\delta _R", "加载点"))
    if row["title"] == "隔离横杆求斜索拉力":
        angle = int(numbers(stem)[1])
        assert detail.count(r"\sin " + str(angle) + r"^{\circ}") >= 2
    if row["title"] == "临界应力与适用区间":
        assert "适用欧拉公式" in result and r"\lambda " in detail
    if row["title"] == "拉扭组合的危险点":
        assert all(t in detail for t in ("A=", "W_p=", "N/A=", "T/W_p=", "N·mm", "mm²", "mm³", r"\sqrt"))
    if row["title"] in MINIMUM | MAXIMUM:
        check_bounds(row, answer, expected[0])
    for key in (ident, ident+"-solution"):
        if row["type"] == "drawing":
            assert key in DRAWINGS
        if key not in DRAWINGS:
            continue
        path = ROOT/"public"/"mechanics"/(key+".svg")
        svg = ET.parse(path).getroot()
        heights = {
            "平行移轴": 266, "中性轴与线性分布": 266, "圆轴内的切应力梯度": 274,
            "销钉双剪": 342, "双剪与挤压的比较": 342, "中板的承压投影面积": 342,
            "隔离横杆求斜索拉力": 310, "吊杆伸长与刚杆转动": 260, "内铰传力与隔离体": 260,
            "截面法与分段扭矩": 270, "扭转表面的斜向应变": 306, "自重引起的轴向伸长": 310,
            "非对称截面的控制边缘": 340, "双向弯曲角点校核": 328
        }
        height = heights.get(row["title"], 210)
        if key != ident:
            height = 262 if row["title"] == "光滑接触的法向约束" else (300 if row["area"] == "剪弯图" else 210)
        assert svg.attrib["viewBox"] == f"0 0 560 {height}"
        assert (svg.get("width"), svg.get("height")) == ("560", str(height))
        assert (DRAWINGS[key]["width"], DRAWINGS[key]["height"]) == (560, height)
        labels = ["".join(item.itertext()).strip() for item in svg.iter() if item.tag.endswith("}text")]
        if row["title"] in {"拉扭组合的危险点", "圆轴内的切应力梯度", "给定载荷的拉杆选型",
                           "许用应力与许可载荷", "圆轴的强度储备", "轴向刚度与位移限制"}:
            assert "c" not in labels, (ident, labels)
        if row["title"] in {"轴向伸长量", "线应变与胡克定律", "轴段扭转变形", "强度和转角双重限制"}:
            assert "c" in labels, (ident, labels)
        if row["title"].startswith("截面法与分段"):
            if key == ident:
                assert [float(x) for x in labels[:2]] == numbers(stem)[-2:]
            else:
                # Recover the signed internal forces from the two unsigned labels and circles.
                magnitudes = [t for t in labels if re.fullmatch(r"\d+(?:\.\d+)?", t)]
                signs = [g.get("data-sign") for g in svg.findall(".//{*}g[@data-sign]")]
                assert len(magnitudes) == len(signs) == 2, (magnitudes, signs)
                assert all(sign in ("+", "-") for sign in signs), signs
                signed = tuple(float(sign + value) for sign, value in zip(signs, magnitudes))
                assert signed == expected, (signed, expected)


def check_offline_boundaries():
    # Probe the offline comparison only. No attempts or student scores are created.
    scalar = units = 0
    for row in BANK:
        if row["type"] in {"drawing", "short", "boolean"}:
            continue
        unit, value = solve(row["title"], row["stem"])
        if isinstance(value, tuple):
            continue
        if unit:
            sample = deepcopy(row)
            if row["type"] == "single":
                index = ord(row["answer"][0]) - 65
                sample["options"][index] = row["options"][index].replace(unit, "otherUnit")
            else:
                sample["answer"][0] = row["answer"][0].replace(unit, "otherUnit")
            try:
                check(sample)
            except AssertionError:
                units += 1
            else:
                raise AssertionError(f"{row['id']} failed to reject an incorrect unit")
        if value:
            for fraction, inside in ((0.000050, True), (0.000052, False)):
                trial = f"{value * (1 + fraction):.15f}"
                assert matches(trial, [value]) == inside, (row["id"], trial)
            scalar += 1
    assert (scalar, units) == (262, 257), (scalar, units)
    print("Offline tolerance pairs:", scalar, "wrong units rejected:", units)


def audit_row(row):
    title, key = row["title"], row["id"]
    stem, _, claim = row["stem"].partition(" 有同学")
    unit, result = solve(title, stem)
    values = result if isinstance(result, tuple) else (result,)
    units = unit if isinstance(unit, tuple) else (unit,) * len(values)
    if title == "单载荷下的内力图":
        units = ("kN", "kN", "kN·m")
    assert len(units) == len(values), title
    reference = row["answer"][0]
    if row["type"] in {"single", "boolean"}:
        reference += " · " + row["options"][ord(reference) - 65]
    recomputed = "，".join(f"{v:.10g} {u}".strip() for v, u in zip(values, units))
    if row["type"] == "short":
        recomputed = f"{values[0]:g}∶{values[1]:g}"
    if row["type"] == "boolean":
        recomputed += "（" + ("与题述值相符" if matches(claim, values) else "与题述值不符") + "）"
    if title in MINIMUM | MAXIMUM:
        direction = "≥" if title in MINIMUM else "≤"
        grid_value = re.search(r"(?:至少取|至多取) \$([0-9.]+)\$", row["explanation"])[1]
        recomputed += f"（分档 {direction} {grid_value} {unit}）"
    links = " · ".join(f"[{label}](public/mechanics/{key}{suffix}.svg)"
                       for label, suffix in (("题图", ""), ("解答图", "-solution"))
                       if key+suffix in DRAWINGS)
    return (f'| {key[5:]} | {title} | {reference.replace("$", "")} | {recomputed} '
            f'| {links or "无图"} |')


def report():
    text = """# 必做题逐题复算表

从题干读入参数，按另外编写的公式复算。全部 304 题通过数值与单位检查，覆盖 67 类模型。配图可在解压后的目录中点击查看。题号对应题库 ID 的后三位。

- 复算列最多显示 10 位有效数字，计算过程保留原精度。按题库展示精度比较，相对误差容限为 0.0051%，接近零时绝对误差容限为 1e-10。
- 多个数值按参考答案的顺序列出。单选比较最接近的选项。判断题列出实际计算值，与题目中的说法对照。证明题只列结论。
- 对 43 道含上下限的题，另列按题中单位每 0.01 一档的可选边界。下限向上取，上限向下取，计算时使用未舍入值。
- 本表用于复核计算结果，未对完整文字论证作形式化验证。图示按题设阅读，不从画面量取尺寸。详细范围见[测试记录](TEST_RESULTS.md)。

| 题号 | 题型 | 题库参考答案 | 独立复算 | 配图 |
| --- | --- | --- | --- | --- |
"""
    return text + "\n".join(map(audit_row, BANK)) + "\n"


if __name__ == "__main__":
    seen = Counter()
    for row in BANK:
        try:
            check(row)
        except Exception as exc:
            raise AssertionError((row["id"], row["title"], row["stem"], exc)) from exc
        seen[row["title"]] += 1
    assert len(DRAWINGS) == 314
    assert {k.removesuffix("-solution") for k in DRAWINGS if k.endswith("-solution")} == (
        {row["id"] for row in BANK if row["type"] == "drawing"} | {"type-051", "type-116"})
    assert sum(seen.values()) == 304 and len(seen) == 67
    limits = MINIMUM | MAXIMUM
    assert limits <= seen.keys()
    print("Bounds checked:", sum(seen[key] for key in limits))
    ranks = Counter()
    for row in BANK:
        if row["type"] == "single":
            values = [numbers(opt)[0] for opt in row["options"]]
            assert len(set(values)) == 4
            correct = values[ord(row["answer"][0]) - 65]
            ranks[sorted(values).index(correct) + 1] += 1
    assert sum(ranks.values()) == 96 and all(ranks[i] >= 10 for i in range(1,5))
    print("Choice ranks:", sorted(ranks.items()))
    print(f"Verified {sum(seen.values())} answers across {len(seen)} problem types, {len(DRAWINGS)} SVG files.")
    if "--probe" in sys.argv:
        check_offline_boundaries()
    if "--report" in sys.argv:
        (ROOT / "EXERCISE_AUDIT.md").write_text(report(), encoding="utf-8")
