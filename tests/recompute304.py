"""独立复核必做题。只依赖 Python 3.11 标准库。

py -3.11 -X utf8 tests/recompute304.py --out results.json
可用 --bank 验证另一版本的 bank.json。发现异常时保留逐题记录并返回非零。
solve 仅接收题干。先完成全部推导和计算，之后才对照选项、判断命题和参考答案。
所有力学计算用 Decimal，工作精度 72 位；显示数值不参与后续计算。
"""
import argparse
import json
import re
from collections import Counter
from dataclasses import dataclass, field
from decimal import Decimal as D, ROUND_CEILING, ROUND_FLOOR, ROUND_HALF_UP, getcontext
from pathlib import Path


BANK = Path(__file__).resolve().parents[1] / "src/modules/content/patterns/bank.json"
getcontext().prec = 72
PI = D("3.1415926535897932384626433832795028841971693993751058209749445923078164062862089986")
SIN = {30: D(1) / 2, 45: D(2).sqrt() / 2, 60: D(3).sqrt() / 2}
NUM = r"[+-]?[0-9]+(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?"
DATA = re.compile(rf"({NUM})\s*([a-zA-Z·²³⁴/°℃]+)?")
STEP = D("0.01")


def require(ok, why):
    if not ok:
        raise ValueError(why)


def close(a, b):
    require(abs(a - b) <= D("1e-60") * max(1, abs(a), abs(b)), f"回代不符 {a}，{b}")


def rounded(x, n=5):
    return x.quantize(D(1).scaleb(x.adjusted() - n + 1), rounding=ROUND_HALF_UP)


def show(x, n=12):
    return format(rounded(x, n).normalize(), "f")


def quantity(label, x, unit):
    value = show(x)
    rel = "=" if x == D(value) else "≈"
    return f"{label}{rel}{value} {unit}".strip()


@dataclass
class Model:
    formula: str
    conditions: str
    values: list[tuple[str, D, str]]
    detail: str = ""
    bound: str = ""
    evidence: str = ""
    diagram: dict = field(default_factory=dict)

    def result(self):
        if self.values and self.values[0][0] == "合力偶矩":
            label, x, unit = self.values[0]
            return f"{label}={x:+} {unit}，{self.detail}"
        parts = [quantity(*v) for v in self.values]
        if self.detail:
            parts.append(self.detail)
        return "，".join(parts)


def one(label, x, unit, formula, conditions, detail="", bound="", evidence=""):
    return Model(formula, conditions, [(label, x, unit)], detail, bound, evidence)


def solve(stem):
    # 判断题待判值不作为已知量。单位串中的 _ 表示无量纲或与后一个量共用单位。
    s = stem.split("有同学得到")[0].replace("−", "-").replace("$", "")
    raw = DATA.findall(s)

    def read(units, *words, signed=()):
        got = " ".join(u or "_" for _, u in raw)
        require(got == units, f"已知量顺序或单位不符，预期 {units}，读到 {got}")
        for w in words:
            require(w in s, f"缺少条件或方向「{w}」")
        data = [D(x) for x, _ in raw]
        require(all(x > 0 or i in signed for i, x in enumerate(data)), "尺寸、材料参数或载荷幅值无效")
        return data

    # 杆、轴及梁的内力图。分段内力从左侧支反力出发，另用右段闭合核验。
    if "画轴力图" in s or "画扭矩图" in s:
        torque = "画扭矩图" in s
        unit, label = ("N·m", "T") if torque else ("kN", "N")
        c, b, f1, f2 = read(f"m m _ {unit}", "左端固定", "分界和右端", "正值画在上方",
                             "右手" if torque else "拉力为正", signed=(2, 3))
        if torque:
            require("右侧外扭矩的代数和" in s and "从右端向左看为顺时针" not in s,
                    "截面扭矩约定或观察方向有误")
        reaction = -(f1 + f2)
        left, right = -reaction, -reaction - f1
        close(right, f2)
        close(left, right + f1)
        sign = ("+x 向右，沿 +x 的右手正矩从右端看为逆时针，内扭矩按右侧外矩和"
                if torque else "向右为正向外力，截面内力拉正压负")
        x = c + b
        peak = max(abs(left), abs(right))
        return Model(
            f"记两处外载为 F₁、F₂，固定端反力或反扭矩 R=−(F₁+F₂)，{label}₁=−R，{label}₂=−R−F₁。",
            f"{sign}。两段无分布载荷，内力分段常值，正上负下。",
            [(f"{label}(0<x<{c} m)", left, unit), (f"{label}({c} m<x<{x} m)", right, unit)],
            f"固定端反作用 {reaction:+} {unit}，绝对峰值 {peak} {unit}",
            evidence=f"x={c} m 跳量 {-f1:+} {unit}，x={x} m 跳量 {-f2:+} {unit} 后闭合到零。",
            diagram={"x_m": [0, c, x], label: [left, right], "reaction": reaction, "peak_abs": peak})
    if "简支梁 UV" in s:
        sign = "x 自 U 向右，左段右切面剪力向下为正，正弯矩使下缘受拉。"
        if "向下集中力" in s:
            p, a, b = read("kN m m", "剪力向下为正", "下缘受拉弯矩为正")
            l = a + b
            ru, rv = p*b/l, p*a/l
            peak = ru*a
            close(ru + rv, p)
            close(peak, rv*b)
            return Model(
                "L=c+s，Rᵤ=Ps/L，Rᵥ=Pc/L。分段 V=Rᵤ、−Rᵥ，M=Rᵤx、Rᵥ(L−x)。",
                sign + "两支座弯矩均为零。集中力处剪力跳变，弯矩连续。",
                [(f"V(0<x<{a} m)", ru, "kN"), (f"V({a} m<x<{l} m)", -rv, "kN"),
                 (f"Mmax(x={a} m)", peak, "kN·m")],
                evidence=f"两端剪力由支反力闭合，x={a} m 处剪力突降 {p} kN 并变号。弯矩先线性增后线性减，两段在峰点相接。",
                diagram={"x_m": [0, a, l], "V": [ru, -rv], "M": [0, peak, 0], "R": [ru, rv]})
        l, q = read("m kN/m", "全跨", "向下均布", "剪力向下", "下缘受拉")
        r = q*l/2
        peak = r*l/2 - q*(l/2)**2/2
        close(r*l - q*l*l/2, D(0))
        return Model(
            "两反力 R=qc/2，V=R−qx，M=Rx−qx²/2，dV/dx=−q，dM/dx=V。",
            sign + "均布载荷满跨，弯矩呈开口向下的抛物线。",
            [("V(0⁺)", r, "kN"), (f"V({l}⁻)", -r, "kN"), (f"Mmax(x={l/2} m)", peak, "kN·m")],
            evidence=f"两反力均向上 {r} kN。剪力线性下降且跨中为零，跨中弯矩最大，两端弯矩为零。",
            diagram={"x_m": [0, l/2, l], "V": [r, 0, -r], "M": [0, peak, 0], "R": [r, r]})

    # 平面静力学、刚杆与弹性杆的协调。
    if "两个共点力" in s:
        a, b = read("N N", "正横轴和正纵轴")
        return one("R", (a*a + b*b).sqrt(), "N", f"R=√({a}²+{b}²) N。",
                   "两力共点且正交，合力指向第一象限。")
    if "方向向量" in s:
        a, b, t = read("_ _ N", "右上方", "水平分量")
        length = (a*a + b*b).sqrt()
        x = t*a/length
        close(x*x + (t*b/length)**2, t*t)
        return one("Fₓ", x, "N", f"Fₓ={t}×{a}/√({a}²+{b}²) N。",
                   "先将索的方向向量归一化。两个分量的平方和等于索力平方。", "向右")
    if "直柄扳手" in s:
        c, p, a = read("m N °", "绝对值")
        return one("力矩绝对值", p*c*SIN[a], "N·m", f"力臂 d={c}sin{a}° m，力矩幅值为 {p}d。",
                   "给定角为力与柄的夹角，只求大小。")
    if "要产生" in s and "纯力偶" in s:
        p, m = read("N N·m", "平行反向", "垂直距离")
        return one("d", m/p, "m", f"d=M/F={m}/{p} m。", "两力等大反向，以作用线法向间距为力偶臂。")
    if "合力偶矩" in s:
        a, b = read("N·m N·m", "逆时针为正", "顺时针力偶")
        require(a > b, "合力偶方向变化，需核对符号")
        return one("合力偶矩", a-b, "N·m", f"M=(+{a}−{b}) N·m。", "共面力偶代数相加，逆时针为正。",
                   "方向为逆时针")
    if "导轨" in s:
        p, q, c, b = read("kN kN m m", "向下", "O")
        require(c < b, "两载位置次序异常")
        m = p*c + q*b
        cond = "两力均在 O 右侧向下，c、s 均从 O 起算，逆时针为正。"
        if "附加" in s:
            return one("附加力偶矩大小", m, "kN·m", f"Mₒ=−({p}×{c}+{q}×{b}) kN·m。",
                       cond, f"代数值 −{m} kN·m，顺时针")
        d = m/(p+q)
        require(c < d < b, "同向平行力合力线未落在两力之间")
        return one("x", d, "m", f"(P+Q)x=Pc+Qs={m} kN·m。", cond, f"在 O 右侧，两力之间，合力向下 {p+q} kN")
    if "光滑斜面" in s:
        a, w = read("° N", "右上方", "水平向右", "静止")
        n = w/SIN[90-a]
        return one("法向力", n, "N", f"N cos{a}°={w} N，水平推力 F=N sin{a}°。",
                   "光滑接触无摩擦，推力无竖直分量，法向力向左上方且垂直于斜面。",
                   quantity("向右推力", w*(SIN[a]/SIN[90-a]), "N"))
    if "水平轻杆" in s:
        if "索" in s:
            b, a, c, p = read("m ° m kN", "铰", "左上", "向下", "索与水平")
            require(c < b, "载荷不在杆内")
            t = p*c/(b*SIN[a])
            close(t*SIN[a]*b, p*c)
            return one("T", t, "kN", f"ΣMₒ=0，T={p}×{c}/({b}sin{a}°) kN。",
                       "O 点铰反力及索的水平分力对 O 无矩。两力臂均从 O 量起，索力沿索向左上方。",
                       quantity("索竖向分力", p*c/b, "kN"))
        b, c, p = read("m m kN", "竖直轻杆", "铰接", "O", "向下")
        require(c < b, "载荷不在杆内")
        r = p*(b-c)/b
        close(r + p*c/b, p)
        return one("O 点竖向反力", r, "kN", f"对右端铰取矩，Rₒ={p}×({b}−{c})/{b} kN。",
                   "竖直轻杆两端铰接且无其他载荷，为二力杆。两反力之和等于外载。", "向上")
    if "水平刚杆" in s:
        b, h, area, e, c, p = read("m mm mm² GPa m kN", "微转", "左铰", "竖直拉杆", "向下")
        require(c < b, "加载点应在 O 与右端之间")
        n = p*c/b
        end = n*1000*h/(e*1000*area)
        delta = end*c/b
        close(n*b, p*c)
        close(end/(1000*b), delta/(1000*c))
        require(end/(1000*b) < D("0.001"), "需复核微转条件")
        return one("加载点下移", delta, "mm",
                   f"N={p}×{c}/{b} kN，ΔH=(1000N)×{h}/({1000*e}×{area}) mm，δ=ΔH×{c}/{b}。",
                   f"竖直吊杆线弹性受拉，E={1000*e} N/mm²。刚杆绕 O 微转，右端下移等于吊杆伸长，位移比等于力臂比。",
                   quantity("吊杆轴力", n, "kN") + "，" + quantity("吊杆伸长及右端下移", end, "mm"))
    if "两根等长轻杆" in s:
        a, p, stress = read("° kN MPa", "对称", "铰", "水平", "向下", "许用拉应力")
        n = p/(2*SIN[a])
        return one("单杆最小面积", 1000*n/stress, "mm²",
                   f"2N sin{a}°={p} kN，A≥1000N/{stress} mm²。",
                   "对称二力杆受拉，水平分力抵消。按单杆轴向强度控制。", quantity("单杆拉力", n, "kN"), "min")

    # 轴向、热变形、试验指标以及销钉剪切与挤压。
    if "线弹性杆的" in s:
        c, area, e, p = read("mm mm² GPa kN", "拉力")
        strain = p*1000/(area*e*1000)
        cond = f"等截面杆轴向受拉，P={p*1000} N，E={e*1000} N/mm²。"
        if "应变" in s:
            return one("拉应变", strain*10**6, "με", "ε=P/(ES)，换为微应变乘 10⁶。",
                       cond + "应变与杆长无关。")
        return one("ΔL", strain*c, "mm", f"ΔL=Pc/(ES)={p*1000}×{c}/({e*1000}×{area}) mm。", cond)
    if "两段串联" in s:
        c, a, b, p, e = read("mm _ mm² kN GPa", "每段长", "端部拉力")
        d1, d2 = [p*1000*c/(e*1000*f) for f in (a, b)]
        return one("总伸长", d1+d2, "mm", "ΔL=Pc(1/A₁+1/A₂)/E。",
                   f"两段等长，同一拉力 {p*1000} N，E={e*1000} N/mm²。弹性伸长按段相加。",
                   quantity("ΔL₁", d1, "mm") + "，" + quantity("ΔL₂", d2, "mm"))
    if "构件承受" in s and "刚度" in s:
        p, d = read("kN mm", "线性关系", "不得超过")
        return one("kmin", p/d, "kN/mm", f"δ=P/k≤{d} mm，k≥{p}/{d} kN/mm。",
                   "位移从未加载状态量起，采用轴向线性力与位移关系。", bound="min")
    if "拉杆受力" in s:
        p, yield_s, n = read("kN MPa _", "屈服强度", "安全系数")
        require(n >= 1, "安全系数不足 1")
        return one("Amin", p*1000*n/yield_s, "mm²",
                   f"1000P/A≤σₛ/n，A≥{p*1000}×{n}/{yield_s} mm²。",
                   "均匀中心受拉，按屈服强度与安全系数确定许用应力。", quantity("许用应力", yield_s/n, "MPa"), "min")
    if "直杆净面积" in s:
        area, yield_s, n = read("mm² MPa _", "屈服极限", "安全系数", "忽略应力集中")
        require(n >= 1, "安全系数不足 1")
        return one("许可拉力", area*yield_s/n/1000, "kN",
                   f"P≤Sσₛ/n={area}×{yield_s}/{n} N，换为 kN 除以 1000。",
                   "只考虑轴向拉伸，按净截面平均正应力控制。", bound="max")
    if "单位体积重" in s:
        c, gamma, e = read("m kN/m³ GPa", "均质等截面", "上端固定", "自由端无")
        stress = gamma*c/1000
        elong = stress/2*(c*1000)/(e*1000)
        close(elong, gamma*1000*c*c/(2*e*10**9)*1000)
        return one("总伸长", elong, "mm",
                   f"q=γA，N(x)=γAx，ΔL=∫₀ᶜγx/E dx={gamma*1000}×{c}²/(2×{e}×10⁹) m，乘 1000 得 mm。",
                   "x 从自由端向上量，自重沿杆长连续分布，轴力自零线性增长。截面面积约去，按弹性小变形积分。",
                   "自由端向下，" + quantity("顶端拉应力", stress, "MPa"))
    if "温度均匀上升" in s:
        dt, e, alpha = read("℃ GPa _", "两端完全固定", "初始无应力", "不失稳")
        mag = e*1000*alpha*dt
        return one("压应力大小", mag, "MPa", f"σ/E+αΔT=0，σ=−{e*1000}×{alpha}×{dt} MPa。",
                   "两端约束使总轴向应变为零，题设保证均匀升温、线弹性且不失稳。", "拉正压负时 σ<0")
    if "抗拉强度" in s:
        p, curr, orig = read("kN mm² mm²", "最大力", "瞬时", "原面积")
        require(curr < orig, "试样面积变化异常")
        return one("σᵦ", 1000*p/orig, "MPa", f"σᵦ=Pmax/A₀={p*1000}/{orig} N/mm²。",
                   f"单向拉伸的抗拉强度取最大工程应力，瞬时面积 {curr} mm² 只用于计算相应真应力。")
    if "断后伸长率" in s:
        orig, curr = read("mm mm", "原标距", "拼合")
        require(curr > orig, "断后标距不大于原标距")
        return one("断后伸长率", (curr-orig)*100/orig, "%", f"δ=({curr}−{orig})/{orig}×100%。",
                   "以原标距为分母，采用断裂后拼合的标距。")
    if "断面收缩率" in s:
        orig, curr = read("mm mm", "圆试样", "颈缩")
        require(curr < orig, "颈缩处直径异常")
        return one("断面收缩率", (orig**2-curr**2)*100/orig**2, "%", f"ψ=(1−{curr}²/{orig}²)×100%。",
                   "按原截面与断后最小截面面积差计算，圆截面面积正比于直径平方。")
    if "双耳板" in s:
        d, p, h = read("mm kN mm", "销钉", "中板厚", "载荷对称")
        shear = 1000*p/2/(PI*d*d/4)
        bearing = 1000*p/(d*h)
        cond = f"总力 {1000*p} N，两个剪切面各承 {500*p} N。中板承受全力，挤压投影为 {d}×{h} mm²。"
        vals, formulas = [], []
        if "平均切应力" in s:
            vals.append(("销钉平均切应力", shear, "MPa"))
            formulas.append("τ=(P/2)/(πd²/4)。")
        if "平均挤压应力" in s:
            vals.append(("中板平均挤压应力", bearing, "MPa"))
            formulas.append("σbs=P/(dh)。")
        require(vals, "缺少销钉计算目标")
        return Model("".join(formulas), cond, vals)

    # 圆轴扭转、传动轴、拉扭复合应力。
    if "由截面转动协调" in s:
        den, = read("_", "均质", "实心圆轴", "线弹性", "非零", "纯扭矩", "s/", "三倍")
        require(den == 3, "证明结论与半径比不符")
        return Model(
            "相邻截面相对转角 dθ，弧移 ρdθ。γ=ρdθ/dx=ρθ′，τ=Gρθ′。"
            "T=∫_A τρ dA=Gθ′∫_A ρ² dA=Gθ′Iₚ，故 τ=Tρ/Iₚ。",
            "均质线弹性实心圆轴作小变形纯扭转，截面作刚性转动。θ′ 为单位长度扭转角，Iₚ 为极惯性矩，T≠0。",
            [], f"τ(s)/τ(s/{den})={den}",
            evidence="两处同截面，T/Iₚ 相同，s>0 且内点切应力非零。比值无量纲。")
    if "实心轴直径" in s and "轴向拉力" in s:
        d, p, t = read("mm kN N·m", "不计应力集中", "第四强度理论", "外缘")
        area = PI*d*d/4
        wp = PI*d**3/16
        normal, shear = 1000*p/area, 1000*t/wp
        principal_radius = ((normal/2)**2 + shear**2).sqrt()
        a, b = normal/2 + principal_radius, normal/2 - principal_radius
        equiv = ((a*a+b*b+(a-b)**2)/2).sqrt()
        close(equiv**2, normal**2+3*shear**2)
        return one("σᵣ₄", equiv, "MPa",
                   f"A=πd²/4，Wₚ=πd³/16，σ={1000*p}/A，τ={1000*t}/Wₚ，σᵣ₄=√(σ²+3τ²)。",
                   "实心圆轴，外缘扭转切应力最大，轴向拉应力均匀。用 N、mm，按第四理论并用三主应力差回代。",
                   "，".join([quantity("A", area, "mm²"), quantity("Wₚ", wp, "mm³"),
                              quantity("σ", normal, "MPa"), quantity("τ", shear, "MPa")]))
    if "距圆心" in s and "圆轴" in s:
        d, t, k = read("mm N·m _", "线弹性", "半径")
        require(k <= 1, "给定半径超过轴外缘")
        r = k*d/2
        return one("切应力大小", 1000*t*r/(PI*d**4/32), "MPa",
                   f"Iₚ=πd⁴/32，ρ={k}×{d}/2 mm，τ={1000*t}ρ/Iₚ。",
                   f"实心圆轴弹性扭转，ρ 自圆心量取，ρ={r} mm，R={d/2} mm，0≤ρ≤R。")
    if "按扭转强度" in s:
        d, tau = read("mm MPa", "实心圆轴", "许用切应力")
        return one("许可扭矩", tau*PI*d**3/16000, "N·m",
                   f"T≤[τ]Iₚ/R={tau}π×{d}³/16 N·mm，除以 1000 得 N·m。",
                   "按实心圆轴表面最大弹性切应力控制，无转角约束。", bound="max")
    if "许用总转角" in s:
        d, c, g, tau, deg = read("mm mm GPa MPa °", "实心圆轴", "许用切应力")
        ip = PI*d**4/32
        strength = tau*ip/(d/2)/1000
        stiffness = (deg*PI/180)*g*1000*ip/c/1000
        t = min(strength, stiffness)
        return one("许可扭矩", t, "N·m",
                   f"Iₚ=πd⁴/32，Tτ=[τ]Iₚ/(d/2)，Tφ=({deg}π/180)×{g*1000}Iₚ/c。两限值由 N·mm 转为 N·m 取小。",
                   "等直实心圆轴弹性扭转，许用角为全长总转角。强度、刚度需同时满足。",
                   quantity("强度限", strength, "N·m") + "，" + quantity("刚度限", stiffness, "N·m") +
                   ("，强度控制" if strength < stiffness else "，刚度控制" if stiffness < strength else "，同时控制"), "max")
    if "受恒扭矩" in s:
        d, c, t, g = read("mm mm N·m GPa", "实心圆轴", "毫弧度")
        ip = PI*d**4/32
        rad = 1000*t*c/(1000*g*ip)
        return one("相对扭转角大小", rad*1000, "mrad",
                   f"Iₚ=π×{d}⁴/32，φ={1000*t}×{c}/({1000*g}Iₚ) rad，乘 1000 得 mrad。",
                   "均质等直实心圆轴，扭矩恒定，按弹性小变形扭转计算。", quantity("Iₚ", ip, "mm⁴"))
    if "传递功率" in s:
        twist = "实心段" in s
        p, n, *other = read("kW r/min mm mm GPa" if twist else "kW r/min", "稳定转动", "不计损耗")
        torque = p*1000/(2*PI*n/60)
        eq = f"ω=2π×{n}/60 rad/s，T={p*1000}/ω N·m。"
        cond = "转速恒定，无功率损耗，P=Tω。"
        if not twist:
            return one("扭矩大小", torque, "N·m", eq, cond)
        c, d, g = other
        phi = 1000*torque*c/(1000*g*(PI*d**4/32))
        return one("相对扭转角大小", phi*180/PI, "°",
                   eq + f"φ=1000T×{c}/({g*1000}×π×{d}⁴/32) rad，乘 180/π 得度。",
                   cond + "实心等直轴段线弹性受扭。", quantity("T", torque, "N·m"))
    if "两端固定" in s and "约束反扭矩" in s:
        c, b, t = read("mm mm N·m", "均质等直圆轴")
        left, right = t*b/(b+c), t*c/(b+c)
        close(left+right, t)
        close(left*c, right*b)
        return one("左反扭矩大小", left, "N·m",
                   f"两反扭矩幅值满足 Tₗ+Tᵣ={t} N·m，Tₗ×{c}=Tᵣ×{b}，Tₗ=Ts/(c+s)。",
                   "两端固支，G Iₚ 相同，两段相对扭转角之和为零。", "左右反矩均与外矩反向，" + quantity("右反扭矩大小", right, "N·m"))

    # 梁与截面性质。
    if "矩形截面宽" in s and ("形心轴" in s or "底边轴" in s):
        b, h = read("mm mm", "矩形截面")
        area = b*h
        iz = b*h**3/12
        if "底边轴" in s:
            val = iz + area*(h/2)**2
            close(val, b*h**3/3)
            return one("I_z′", val, "mm⁴", f"I_z′=bh³/12+bh(h/2)²={b}×{h}³/3 mm⁴。",
                       f"水平形心轴 z 与底边轴 z′ 平行，间距 {h/2} mm。另以底边起积分 ∫₀ʰ by²dy 验算。")
        if "惯性半径" in s:
            return one("i_z", (iz/area).sqrt(), "mm", f"i_z=√(I_z/A)={h}/√12 mm。",
                       "取水平形心轴，I_z=bh³/12，A=bh，长度量纲。")
        require("抗弯截面系数" in s, "未识别截面性质")
        return one("W_z", iz/(h/2), "mm³", f"W_z=I_z/(h/2)={b}×{h}²/6 mm³。",
                   "矩形关于水平形心轴对称，上下缘至轴均为 h/2。")
    if "形心直径惯性矩" in s:
        iz, = read("mm⁴", "实心圆轴", "极惯性矩")
        return one("Iₚ", 2*iz, "mm⁴", f"Iₚ=I_y+I_z=2×{iz} mm⁴。",
                   "圆截面对过圆心的正交直径轴惯性矩相等。")
    if "中性轴下方" in s:
        b, h, m, y = read("mm mm kN·m mm", "矩形", "正弯矩", "拉应力")
        require(y <= h/2, "给定点在截面以外")
        stress = m*10**6*y/(b*h**3/12)
        return one("拉应力", stress, "MPa", f"y=−{y} mm，I_z=bh³/12，σ=−{m*10**6}y/I_z。",
                   f"平面弯曲，y 轴向上。该点在中性轴下方 {y} mm，距轴不超过 {h/2} mm，正弯矩使下部受拉。")
    if "中性轴处切应力" in s:
        b, h, v = read("mm mm kN", "矩形梁")
        tau = 1000*v*(b*h/2)*(h/4)/((b*h**3/12)*b)
        close(tau, 1500*v/(b*h))
        return one("切应力大小", tau, "MPa", f"S=(bh/2)(h/4)，I=bh³/12，τ={1000*v}S/(Ib)。",
                   "矩形梁横向弯曲，中性轴处切应力最大，为平均切应力的 1.5 倍。")
    if "简支矩形梁" in s:
        udl = "全跨均布" in s
        l, b, h, p = read("m mm mm kN/m" if udl else "m mm mm kN", "向下", "最大弯曲正应力")
        v = p*l/2 if udl else p/2
        m = v*l/2 - (p*l*l/8 if udl else 0)
        eq = "Vmax=qc/2，Mmax=qc²/8。" if udl else "Vmax=P/2，Mmax=Pc/4。"
        cond = "荷载关于跨中对称，最大正弯矩在跨中，上压下拉。矩形等截面，采用弹性梁理论。"
        vals = [("正应力最大绝对值", m*10**6/(b*h*h/6), "MPa")]
        eq += "截面边缘 |σ|max=6×10⁶Mmax/(bh²)。"
        if "切应力" in s:
            vals.append(("切应力最大绝对值", 1500*v/(b*h), "MPa"))
            eq += "中性轴 |τ|max=1.5×10³Vmax/(bh)。"
            cond += "支座内侧剪力幅值最大。"
        return Model(eq, cond, vals, quantity("Mmax", m, "kN·m")+"，"+quantity("剪力峰值", v, "kN"))
    if "弯矩增量" in s:
        l, q = read("m kN/m", "简支", "全跨向下均布", "跨中", "下缘受拉", "剪力向下")
        delta = q*l/2 * (l/2)/2
        return one("ΔM", delta, "kN·m", f"V=q(c/2−x)，ΔM=∫₀ᶜ⁄²Vdx={q}×{l}²/8 kN·m。",
                   "左半跨剪力图为正三角形，跨中剪力为零，左端弯矩为零。", "弯矩增加")
    if "仅按抗弯强度" in s:
        c, p, b, stress = read("m kN mm MPa", "悬臂梁", "矩形", "最小高度")
        h = (6*p*c*10**6/(b*stress)).sqrt()
        close(6*p*c*10**6/(b*h*h), stress)
        return one("hmin", h, "mm", f"固定端弯矩幅值 Pc={p*c*10**6} N·mm，h≥√[6Pc/(b[σ])]。",
                   "末端竖直力与水平梁垂直，仅按固定端矩形截面边缘抗弯强度控制。", bound="min")
    if "上翼缘" in s:
        b, t, h, w, m = read("mm mm mm mm kN·m", "居中", "不含翼缘", "水平形心轴", "正弯矩")
        require(b > w, "T 形截面翼缘宽应大于腹板厚")
        H = h+t
        area = b*t + w*h
        # 自底部积分后移至形心，另按两矩形各自形心平移核验。
        yc = (w*h*h + b*(H*H-h*h))/(2*area)
        iz = (w*h**3+b*(H**3-h**3))/3 - area*yc**2
        close(iz, w*h**3/12+w*h*(yc-h/2)**2 + b*t**3/12+b*t*(h+t/2-yc)**2)
        top, bot = m*10**6*(H-yc)/iz, m*10**6*yc/iz
        edge = "下缘受拉控制" if bot > top else "上缘受压控制"
        return one("最大正应力绝对值", max(top, bot), "MPa",
                   "翼缘宽 b、厚 t，腹板高 h、厚 w。H=h+t，A=bt+wh，ȳ=[wh²+b(H²−h²)]/(2A)，"
                   f"I_z=[wh³+b(H³−h³)]/3−Aȳ²，|σ|max={m*10**6}max(ȳ,H−ȳ)/I_z。",
                   f"底边 y=0，H={H} mm。两部分无重叠，按平行轴定理交叉核对，正弯矩使下缘受拉。",
                   "，".join([quantity("ȳ", yc, "mm"), quantity("I_z", iz, "mm⁴"),
                              quantity("上缘压应力大小", top, "MPa"), edge]))
    if "角点最大拉应力" in s:
        b, h, mz, my = read("mm mm kN·m kN·m", "矩形", "M_z", "M_y")
        iz, iy = b*h**3/12, h*b**3/12
        corners = {(y, z): 10**6*(my*z/iy-mz*y/iz) for y in (-h/2, h/2) for z in (-b/2, b/2)}
        require(max(corners, key=corners.get) == (-h/2, b/2), "角点应力方位变化")
        return one("σmax", max(corners.values()), "MPa",
                   f"σ=10⁶({my}z/I_y−{mz}y/I_z)，I_y=hb³/12，I_z=bh³/12。",
                   "正 x 截面朝外，+y 向上，+z 向左。按形心主轴叠加，比较四个角的代数应力。",
                   f"左下角 y=−{h/2} mm、z=+{b/2} mm，两项同为拉应力")
    if "短柱矩形截面" in s:
        kern = "最大偏心距" in s
        b, h, p, *rest = read("mm mm kN" if kern else "mm mm kN mm", "宽度方向", "忽略二阶效应")
        area, w = b*h, h*b*b/6
        cond = "短柱中心受压与单向弯曲叠加，偏心沿宽 b，绕竖向形心轴弯曲，忽略二阶效应。"
        if kern:
            e = w/area
            close(1000*p/area, 1000*p*e/w)
            return one("emax", e, "mm", f"远侧 −P/A+Pe/W≤0，e≤W/A={b}/6 mm。",
                       cond + "在所求极限处远侧正应力为零，P>0 可约去。", bound="max")
        e, = rest
        require(e < b/2, "压力作用线在截面外")
        return one("近侧压应力大小", 1000*p*(1/area + e/w), "MPa",
                   f"A=bh，W=hb²/6，近侧 |σ|={1000*p}/A+{1000*p}×{e}/W。", cond,
                   quantity("远侧正应力（拉正）", 1000*p*(e/w-1/area), "MPa"))
    if "等截面悬臂梁" in s:
        udl, rotation = "均布" in s, "转角" in s
        l, ei, load = read("m kN·m² kN/m" if udl else "m kN·m² kN", "向下", "小挠度",
                           "全长" if udl else "自由端向下力")
        # 曲率积分：距自由端 u 处，弯矩幅值 B·u^a；挠度积分多一项力臂 u。
        a, coeff = (2, load/2) if udl else (1, load)
        order = a + (1 if rotation else 2)
        val = coeff*l**order/(ei*order)
        moment = "q u²/2" if udl else "P u"
        eq = f"u 自自由端量起，|M|={moment}，"
        cond = "固端位移及转角均为零，EI 恒定，线弹性小挠度，忽略剪切变形。"
        if rotation:
            eq += "|θ|=∫₀ᶜ|M|du/(EI)，rad 乘 1000 得 mrad。"
            return one("自由端转角大小", val*1000, "mrad", eq, cond, "左端固定时顺时针")
        require("挠度" in s, "悬臂梁求解目标不明")
        eq += "|w|=∫₀ᶜu|M|du/(EI)，m 乘 1000 得 mm。"
        return one("自由端挠度大小", val*1000, "mm", eq, cond, "向下")
    if "延伸段无载" in s:
        c, p, b, ei = read("m kN m kN·m²", "跨中向下", "简支段", "小变形")
        theta = (p*c/4)*(c/2)/2/ei
        return one("伸出端位移大小", theta*b*1000, "mm",
                   "跨中斜率为零，右支座转角 θ=Pc²/(16EI) rad，δ=sθ×1000 mm。",
                   "支座处位移为零，无载外伸段弯矩和曲率为零，沿右支座切线延伸。", "向上")
    if "左端固支、右端简支" in s:
        c, q = read("m kN/m", "等截面", "全跨受向下均布载荷", "忽略剪切变形")
        r = 3*q*c/8
        close(q*c**4/8, r*c**3/3)
        return one("右支反力", r, "kN",
                   f"解除右支承，qc⁴/(8EI)−Rc³/(3EI)=0，R=3×{q}×{c}/8 kN。",
                   "等截面弹性梁，EI 恒定，忽略剪切变形。右支座竖向位移为零。", "向上")

    # 应力状态、弹性本构和强度理论。
    if "各向同性线弹性" in s:
        e, nu = read("GPa _", "泊松比", "剪切模量")
        require(-1 < nu < D("0.5"), "泊松比不符合各向同性材料要求")
        return one("G", e/(2*(1+nu)), "GPa", f"G=E/[2(1+ν)]={e}/[2(1+{nu})] GPa。",
                   "各向同性线弹性材料，−1<ν<0.5，E 与 G 同量纲。")
    if "垂直板面" in s:
        a, b, e, nu = read("_ MPa GPa _", "平面应力", "微应变", signed=(0, 1, 3))
        strain = -nu*(a+b)/(1000*e)
        require(strain < 0 and -1 < nu < D("0.5"), "横向不受压缩或泊松比异常")
        return one("压缩应变大小", -strain*10**6, "με",
                   f"ε⊥=−ν(σ₁+σ₂)/E，E={1000*e} MPa，结果取绝对值乘 10⁶。",
                   "薄板按各向同性线弹性平面应力处理，板厚方向正应力为零，两面内应力之和为正。")
    if "平面应力单元" in s:
        x, y, t = read("MPa MPa MPa", "面内", signed=(0, 1, 2))
        mid = (x+y)/2
        radius = (mid**2-(x*y-t*t)).sqrt()
        close(radius**2, ((x-y)/2)**2+t*t)
        cond = "仅比较面内主应力，应力圆半径等于面内最大切应力的绝对值。"
        eq = "C=(σₓ+σᵧ)/2，R=√[C²−(σₓσᵧ−τₓᵧ²)]，面内主应力为 C±R。"
        if "最大面内主应力" in s:
            return one("最大面内主应力", mid+radius, "MPa", eq, cond, quantity("R", radius, "MPa"))
        require("最大切应力" in s, "应力状态求解目标不明")
        return one("最大面内切应力绝对值", radius, "MPa", eq, cond, quantity("C", mid, "MPa"))
    if "三个主应力" in s:
        a, b, c, nu, rule = read("_ _ MPa _ _", "依次", "第", "强度理论", signed=(0, 1, 2, 3))
        require(a >= b >= c and -1 < nu < D("0.5"), "主应力顺序或泊松比异常")
        theory = {
            1: ("σᵣ₁=σ₁", a, "最大拉应力准则"),
            2: ("σᵣ₂=σ₁−ν(σ₂+σ₃)", a-nu*(b+c), "各向同性线弹性，最大伸长线应变准则"),
            3: ("σᵣ₃=σ₁−σ₃", a-c, "最大切应力准则"),
            4: ("σᵣ₄=√[((σ₁−σ₂)²+(σ₂−σ₃)²+(σ₃−σ₁)²)/2]",
                (((a-b)**2+(b-c)**2+(c-a)**2)/2).sqrt(), "畸变能准则")
        }
        eq, val, basis = theory[rule]
        return one(f"第{rule}理论相当应力", val, "MPa", eq+"。",
                   f"主应力按 σ₁≥σ₂≥σ₃ 排序，依题取{basis}。仅求相当应力。")
    if "截面的外法线" in s:
        x, a = read("MPa °", "单向拉", "正应力")
        cos_squared = {30: D(3)/4, 45: D(1)/2, 60: D(1)/4}
        return one("法向拉应力", x*cos_squared[a], "MPa", f"σₙ=σcos²α={x}cos²{a}° MPa。",
                   "夹角由拉伸轴与截面外法线量取，对单向应力作两次法向投影。")
    if "纯剪切" in s:
        t, g, a = read("MPa GPa °", "母线", "水平向右", "拉伸主方向")
        require(a == 45, "主拉方向需按正剪应力方向重新确认")
        return one("拉伸主应变", t/(g*1000)/2*10**6, "με",
                   f"γ=τ/G={t}/{g*1000}，εα=(γ/2)sin(2α)，乘 10⁶ 得微应变。",
                   "圆轴表面线弹性纯剪，正向为右面向上、上面向右。工程剪应变是张量剪应变的两倍。", "主拉方向从水平母线向右上转 45°")

    # 压杆。等效长度由两端约束决定。题设未给比例极限时，仅在题设明示适用时使用欧拉公式。
    if "压杆" in s or "控制柔度" in s:
        pinned, cant = "两端铰支" in s, "一端固定另一端自由" in s
        require(pinned != cant, "压杆端部约束不唯一")
        mu, support = (1, "两端铰支") if pinned else (2, "一端固定一端自由")
        if "控制柔度" in s:
            c, r1, r2 = read("mm _ mm", "主惯性半径", "端部约束相同")
            return one("λmax", max(mu*c/r1, mu*c/r2), "",
                       f"λmax=max(μc/i₁,μc/i₂)={mu}×{c}/{min(r1,r2)}。",
                       f"{support}，μ={mu}。两主平面计算长度相同，取较小惯性半径。", "无量纲")
        if "比例极限" in s:
            c, r, e, limit = read("mm mm GPa MPa", "最小惯性半径", "理想直压杆")
            slenderness = mu*c/r
            minimum = PI*(1000*e/limit).sqrt()
            require(slenderness >= minimum, "柔度低于欧拉适用下限，不得套用")
            stress = PI**2*(1000*e)/slenderness**2
            require(stress <= limit, "计算应力超过比例极限")
            return one("临界应力", stress, "MPa", f"λ=μc/i，λₚ=π√(E/σₚ)，σcr=π²E/λ²，E={e*1000} MPa。",
                       f"{support}，μ={mu}。{quantity('λ',slenderness,'')}，{quantity('λₚ',minimum,'')}，λ≥λₚ。欧拉公式适用。",
                       f"低于比例极限 {limit} MPa")
        allow = "许可轴向压力" in s
        c, e, i, *rest = read("mm GPa mm⁴ _" if allow else "mm GPa mm⁴",
                              "理想细长压杆", "满足欧拉公式条件", "最小形心主惯性矩")
        force = PI**2*e*1000*i/(mu*c)**2/1000
        eq = f"Pcr=π²×{1000*e}×{i}/({mu}×{c})² N，除以 1000 得 kN。"
        cond = f"{support}，μ={mu}，计算长度 {mu*c} mm。题设明示适用欧拉公式，按最小主惯性矩求首阶弹性屈曲。"
        if not allow:
            return one("Pcr", force, "kN", eq, cond)
        n, = rest
        require(n >= 1, "稳定安全系数不足 1")
        return one("许可轴向压力", force/n, "kN", eq+f"许可压力=Pcr/{n}。", cond, quantity("Pcr", force, "kN"), "max")
    raise ValueError("未识别题干力学模型")



# 以下为独立计算完成后的对照阶段。除选项和判断命题外，也核查答案中各量的顺序、
# 正负及单位，核对解析中给出的工程分档。所有比较都用未格式化的 Decimal 结果。
def plain(text):
    return text.replace("−", "-").replace("$", "").strip()


def reference_value(x, u):
    # 截面几何量以整 mm³、mm⁴ 输出，其他普通数值按五位有效数字。
    if u in {"mm³", "mm⁴"}:
        return x.quantize(D(1), rounding=ROUND_HALF_UP)
    return rounded(x)


def numeric_option(text, unit):
    match = re.fullmatch(rf"({NUM})\s*{re.escape(unit)}", plain(text))
    require(match, f"数值或单位格式不符「{text}」，应为 {unit or '无量纲'}")
    return D(match[1])


def check_choice(q, m, extra):
    (_, x, unit), = m.values
    options = [numeric_option(t, unit) for t in q["options"]]
    require(len(options) == 4, "单选题选项数异常")
    require(len(set(options)) == len(options), "存在数值重复选项")
    require(len(set(rounded(v) for v in options)) == len(options), "选项舍入至五位有效数字后重合")
    distances = [abs(v-x) for v in options]
    best = min(distances)
    require(distances.count(best) == 1, "多个选项与精确值距离相同")
    k = distances.index(best)
    key = chr(65+k)
    extra.update(letter=key, options=options, errors=distances)
    expected = reference_value(x, unit)
    require(options[k] == expected, f"最近项 {key} 的值不等于复算所需显示值 {expected} {unit}")
    require(q["answer"] == [key], f"独立判定 {key}，题库答案字母不符")
    gap = sorted(distances)[1]
    value = plain(q["options"][k])
    return (f"四项{('单位均为 '+unit) if unit else '均无量纲'}，舍入后互异。"
            f"唯一最近项 {key}（{value}），{quantity('绝对误差', best, unit)}，"
            f"{quantity('次近项误差', gap, unit)}。答案字母一致。")


def check_boolean(q, m, extra):
    (_, x, unit), = m.values
    require(q["options"] == ["正确", "错误"], "判断题选项顺序异常")
    match = re.search(r"有同学得到\s*(.+?)（按五位有效数字比较）", q["stem"])
    require(match, "判断题缺少待判值或比较精度")
    trial = numeric_option(match[1], unit)
    true = rounded(trial) == rounded(x)
    key = "A" if true else "B"
    extra.update(letter=key, claim=trial, valid=true)
    require(q["answer"] == [key], f"独立判定为 {key}，题库判定不符")
    return (f"复算值取五位有效数字为 {rounded(x):f} {unit}，题述 {trial} {unit}，"
            f"二者{'一致' if true else '不符'}。应判{'正确' if true else '错误'}（{key}），与答案一致。")


def check_bound(q, m, extra):
    (_, x, unit), = m.values
    lower = m.bound == "min"
    rounding = ROUND_CEILING if lower else ROUND_FLOOR
    direction = "向上" if lower else "向下"
    word = "至少" if lower else "至多"
    # 用未舍入的理论限值确定安全档，再尝试相邻不安全档。
    safe = x.quantize(STEP, rounding=rounding)
    other = safe - STEP if lower else safe + STEP
    require((other < x <= safe) if lower else (safe <= x < other), "选型回代不成立")
    extra.update(bound=m.bound, safe=safe, rejected=other, margin=abs(safe-x))
    exp = plain(q["explanation"])
    matches = re.findall(rf"0\.01\s*{re.escape(unit)}\s*分档，(至少|至多)取\s*({NUM})\s*{re.escape(unit)}(?=[。，\s]|$)", exp)
    require(len(matches) == 1, "需核实解析内 0.01 工程分档、单位及方向")
    wording, given = matches[0]
    require(wording == word and D(given) == safe, f"工程分档应{word}取 {safe} {unit}")
    if "整毫米" in exp:
        integer = x.to_integral_value(rounding=rounding)
        require(re.search(rf"整毫米.*?{integer}\s*mm", exp), f"整毫米应选 {integer} mm")
    return (f"按 0.01 {unit} {direction}分档，{word}取 {safe} {unit}。"
            f"相邻的 {other} {unit} 越过理论{'下限' if lower else '上限'}，解析取值及方向一致。")


def check_subjective(q, m):
    answer = plain(q["answer"][0])
    if m.bound:
        (_, x, unit), = m.values
        lower = m.bound == "min"
        word = "理论下限" if lower else "理论上限"
        require(word in answer, f"答案应注明{word}")
        v = numeric_option(answer.split(word)[1].removeprefix("约为").removeprefix("为").strip(), unit)
        # 原库中的主观限值按八位有效数字向安全侧显示，另有独立的 0.01 工程分档。
        directed = x.quantize(D(1).scaleb(x.adjusted()-7), rounding=ROUND_CEILING if lower else ROUND_FLOOR)
        require(v == directed, f"理论限值按八位有效数字向安全侧显示应为 {directed} {unit}")
        return f"参考值 {v} {unit} 与理论界限按八位有效数字向安全侧取值一致。"
    values = [(reference_value(x, u), u) for _, x, u in m.values]
    if len(values) == 2:
        names = ["正应力", "切应力"] if "正应力" in m.values[0][0] else ["切应力", "挤压应力"]
        parts = answer.rstrip("。").split("，")
        require(len(parts) == 2, "双结果数目有误")
        for field, name, (value, u) in zip(parts, names, values):
            require(field.startswith(name), f"缺少{name}或顺序不符")
            require(numeric_option(field[len(name):], u) == value, f"{name}值或单位不符")
        return "两个应力分别比较，量名、数值顺序和 MPa 单位均一致。"
    (value, unit), = values
    if "比例极限" in q["stem"] and "临界应力" in q["stem"]:
        # solve() 已独立比较柔度及临界应力。另核图文展示所需的适用性判断。
        prefix = "适用欧拉公式，临界应力约为"
        require(answer.startswith(prefix), "参考答案缺少欧拉公式适用性判断")
        answer = answer.removeprefix(prefix).strip()
    if "合力偶矩" in q["stem"]:
        require("逆时针" in answer and answer.startswith("+"), "答案未同时明确正号与逆时针方向")
        answer = answer.split("，")[0]
    require(numeric_option(answer, unit) == value, f"显示值应为 {value} {unit}")
    precision = "按整单位取近似值" if unit in {"mm³", "mm⁴"} else "按五位有效数字比较"
    return f"{precision}，复算 {value:f} {unit or '（无量纲）'}，与参考值和量纲一致。"


def check_drawing(q, m):
    answer = plain(q["answer"][0])
    vals = [reference_value(x, u) for _, x, u in m.values]
    if "T" in m.diagram or "N" in m.diagram:
        unit = m.values[0][2]
        pair = re.fullmatch(rf"左段\s*({NUM})\s*{unit}，右段\s*({NUM})\s*{unit}。?", answer)
        require(pair and [D(num) for num in pair.groups()] == vals, "左右段的值、正负或单位不符")
    elif "均布" in q["stem"]:
        pair = re.fullmatch(rf"两端内侧剪力为\s*±({NUM})\s*kN，跨中最大弯矩\s*({NUM})\s*kN·m。?", answer)
        require(pair and [D(pair[1]), -D(pair[1]), D(pair[2])] == vals, "均布题剪力、弯矩峰值或单位不符")
    else:
        triple = re.fullmatch(rf"剪力由\s*({NUM})\s*跳至\s*({NUM})\s*kN，弯矩峰值\s*({NUM})\s*kN·m。?", answer)
        require(triple and [D(num) for num in triple.groups()] == vals, "集中荷载题剪力、弯矩峰值或单位不符")
    return "与作图题文字答案的数值、符号及单位一致。"


def check_proof(q):
    answer = plain(q["answer"][0])
    require(re.search(r"3\s*[:：]\s*1", answer), "两点切应力比例不符")
    text = re.sub(r"\s+", "", plain(q["explanation"])).replace("{", "").replace("}", "")
    text = text.replace(r"\,", "")
    items = [r"\theta'=d\theta/dx", r"\gamma=\rhod\theta/dx=\rho\theta'",
             r"\tau=G\gamma=G\rho\theta'", r"I_p=\int_A\rho^2dA",
             r"T=\int_A\tau\rhodA", r"T=G\theta'\int_A\rho^2dA=G\theta'I_p",
             r"\tau(\rho)=T\rho/I_p", r"T\ne0", r"|\tau(s)|/|\tau(s/3)|=s/(s/3)=3"]
    for item in items:
        _, sep, text = text.partition(item)
        require(sep, f"证明需补充或复核推导环节 {item}")
    return "按推导顺序核对转角定义、变形协调、剪切胡克定律、极惯性矩、力矩平衡、消元与两点比值，结论一致。"


def audit(bank):
    require([q["id"] for q in bank] == [f"type-{n:03d}" for n in range(1, 305)], "题号缺失、重排或重复")
    require(Counter(q["kind"] for q in bank) == {"判断": 10, "选择": 96, "计算": 82, "填空": 91, "证明": 1, "作图": 24},
            "各题型数量错误")
    require(set(q["group"] for q in bank) == set(range(1, 18)), "17 组编号不完整")
    types = {"判断":"boolean", "选择":"single", "计算":"calculation", "填空":"blank", "证明":"short", "作图":"drawing"}
    # 第一遍严格限制为题干输入，单题不可复核不妨碍其余题目。
    models, report = {}, {}
    for q in bank:
        key = q["id"]
        row = report[key] = dict(formula="", conditions="", result="", check="", issues=[])
        try:
            m = models[key] = solve(q["stem"])
            row.update(formula=m.formula, conditions=m.conditions, result=m.result(),
                       values=[dict(label=label, value=x, unit=unit) for label, x, unit in m.values])
            if m.diagram:
                row["diagram"] = m.diagram
        except (ArithmeticError, ValueError, KeyError, TypeError) as exc:
            row["issues"].append(f"题干或模型待核实（{exc}）")
    for q in bank:
        key, kind = q["id"], q["kind"]
        row = report[key]
        if key not in models:
            continue
        m = models[key]
        checks = [m.evidence]
        try:
            require(types[kind] == q["type"], "题型字段不符")
            require(len(q["answer"]) == 1, "答案条目数不符")
            if kind == "选择":
                checks.append(check_choice(q, m, row))
            elif kind == "判断":
                checks.append(check_boolean(q, m, row))
            elif kind == "作图":
                checks.append(check_drawing(q, m))
            elif kind == "证明":
                checks.append(check_proof(q))
            else:
                checks.append(check_subjective(q, m))
        except (ValueError, KeyError, IndexError, ArithmeticError) as exc:
            row["issues"].append(str(exc))
        if m.bound:
            try:
                checks.append(check_bound(q, m, row))
            except (ValueError, KeyError, IndexError, ArithmeticError) as exc:
                row["issues"].append(str(exc))
        row["check"] = "".join(checks) or "待复核"
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bank", type=Path, default=BANK)
    parser.add_argument("--out", type=Path, help="逐题 UTF-8 JSON 文件，Decimal 数值按字符串无损保存")
    args = parser.parse_args()
    bank = json.loads(args.bank.read_text(encoding="utf-8-sig"))
    report = audit(bank)
    if args.out:
        require(args.out.resolve() != args.bank.resolve(), "输出路径与题库重合")
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(json.dumps(report, ensure_ascii=False, indent=2, default=str)+"\n", encoding="utf-8")
    bounds = Counter(row["bound"] for row in report.values() if "bound" in row)
    problems = {key: row["issues"] for key, row in report.items() if row["issues"]}
    print(f"题目 {len(report)}，选择 {sum('options' in r for r in report.values())}，"
          f"判断 {sum('claim' in r for r in report.values())}，内力图 {sum('diagram' in r for r in report.values())}，"
          f"工程下限 {bounds['min']}，上限 {bounds['max']}，待复核 {len(problems)}")
    for key, messages in problems.items():
        print(key, "。".join(messages))
    require(bounds == {"min": 13, "max": 30}, "工程分档数不符")
    return int(bool(problems))


if __name__ == "__main__":
    raise SystemExit(main())
