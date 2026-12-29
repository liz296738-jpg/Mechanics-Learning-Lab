"""Rebuild only the 10 circular shaft exercises and three answer sketches."""
from pathlib import Path

DEST = Path(__file__).resolve().parents[1] / "public" / "mechanics"
K, T, F, D = "#204857", "#087e73", "#e77932", "#567a86"
Y = 122
svg = []


def path(d, stroke=K, w=2.3, fill="none", extra=""):
    svg.append(f'<path d="{d}" stroke="{stroke}" stroke-width="{w}" fill="{fill}" {extra}/>')


def line(x1, y1, x2, y2, c=K, w=1.8, dashed=False):
    path(f"M{x1} {y1}L{x2} {y2}", c, w, extra='stroke-dasharray="7 5"' if dashed else "")


def ellipse(x, y, rx, ry, fill="#d5f4ec", stroke=K, w=2.4):
    svg.append(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{fill}" stroke="{stroke}" stroke-width="{w}"/>')


def txt(x, y, text, c=K, size=21):
    svg.append(f'<text x="{x}" y="{y}" font-size="{size}" font-weight="600" text-anchor="middle" fill="{c}">{text}</text>')


def arrow(x1, y1, x2, y2, c=F):
    path(f"M{x1} {y1}L{x2} {y2}", c, 3.5, extra=f'marker-end="url(#{"o" if c == F else "g"})"')


def save(key):
    markers = "".join(f'<marker id="{s}" markerWidth="5" markerHeight="4" refX="4.6" refY="2" orient="auto"><path d="M0 0L5 2 0 4 1 2Z" fill="{c}"/></marker>' for s,c in [("o",F),("g",T)])
    doc = ('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="256" viewBox="0 0 600 256">\n'
           '<defs><linearGradient id="body" x2="0" y2="1"><stop stop-color="#bde6dd"/><stop offset=".28" stop-color="#e1f8f2"/><stop offset=".78" stop-color="#caede3"/><stop offset="1" stop-color="#8fcfc0"/></linearGradient>'
           + markers + '</defs>\n<g stroke-linejoin="round" stroke-linecap="round" font-family="Arial, Microsoft YaHei, sans-serif">\n'
           + '\n'.join(svg) + '\n</g></svg>\n')
    (DEST / f"pilot-shaft-{key}.svg").write_text(doc, encoding="utf-8", newline="\n")
    svg.clear()


def cylinder(a,b,r=33):
    t,u = Y-r,Y+r
    path(f"M{a} {t}H{b}A{r*.4} {r} 0 0 1 {b} {u}H{a}A{r*.4} {r} 0 0 1 {a} {t}Z",fill="url(#body)")
    path(f"M{a} {t}A{r*.4} {r} 0 0 1 {a} {u}", D,1.4,extra='stroke-dasharray="5 5"')
    ellipse(b,Y,r*.4,r,"#96d6c8")


def wall():
    for y in range(Y-61,Y+63,11):
        line(22,y+14,40,y,D,1.5)
    line(40,Y-66,40,Y+71,K,3.5)


def rod(b=280,r=33):
    cylinder(40,b,r)
    line(40,Y,b+17,Y,D,1.4,True)
    wall()


def torque(x,name="T",reverse=False,r=58):
    # Back arc stops where the cylindrical surface hides it.
    a,b=(Y+r,Y-r) if reverse else (Y-r,Y+r)
    s=0 if reverse else 1
    path(f"M{x-21} {a+(15 if not reverse else -15)}Q{x-13} {a} {x} {a}A30 {r} 0 0 {s} {x} {b}",F,3.5,extra='marker-end="url(#o)"')
    txt(x, a+(30 if reverse else -12), name, F)


def dim(a,b,label,y=211):
    for x in [a,b]:
        line(x,y-27,x,y+7,D,1.5)
    line(a,y,b,y,D,1.5)
    for x,k in [(a,1),(b,-1)]:
        path(f"M{x} {y}l{12*k} -3v6Z",D,1,D)
    txt((a+b)/2,y+28,label)


def couple(x):
    # Two opposed axial forces represent a pure bending couple.
    arrow(x+86,Y-27,x,Y-27)
    arrow(x,Y+27,x+86,Y+27)
    txt(x+61,Y-40,"M",F)


def section(x=492,r=56,hole=0,labels=False):
    ellipse(x,Y,r,r)
    if hole:
        ellipse(x,Y,hole,hole,"#f7fbfb")
    line(x-r-8,Y,x+r+8,Y,D,1.4,True)
    line(x,Y-r-9,x,Y+r+9,D,1.4,True)
    ellipse(x,Y,2,2,K)
    if labels:
        for dx,dy,key in [(0,-1,"A"),(0,1,"B"),(-1,0,"C"),(1,0,"D")]:
            ellipse(x+dx*r,Y+dy*r,4,4,K)
            txt(x+dx*(r+23),Y+7+dy*(r+23),key)
        txt(x-15,Y+21,"O",D,17)


def pointload(x):
    arrow(x,Y,x,201)
    txt(x+23,194,"F",F)


rod()
torque(190)
arrow(280,Y,380,Y)
txt(350,Y-12,"N",F)
section(labels=True)
save("01")

rod()
torque(172)
couple(280)
section(labels=True)
txt(492,243,"截面端视",D,18)
save("02")

rod()
torque(166)
arrow(280,Y,380,Y)
txt(350,Y-13,"N",F)
section()
line(436,Y,548,Y,K,2)
txt(492,226,"d = 40 mm")
txt(166,228,"T 可变",T)
save("03")

rod()
ellipse(280,Y,6.6,16.5,"#547d84")
torque(175)
arrow(280,Y,375,Y)
txt(349,Y-12,"N",F)
section(491,60,30)
line(453,75,420,42)
txt(436,30,"D = 40")
line(511,144,560,193)
txt(531,218,"d = 20")
txt(198,228,"直径单位 mm",D,18)
save("04")

rod(439)
torque(300)
pointload(439)
dim(40,439,"0.50 m",218)
txt(458,77,"自由端",K,19)
save("05")

rod(456)
torque(236,"600")
torque(412,"400",True)
couple(456)
txt(53,45,"A")
txt(236,223,"B")
txt(453,50,"C")
txt(526,222,"N·m",D,18)
save("06")

rod(286)
torque(163)
section(462)
arrow(462,Y,462,19)
arrow(462,Y,570,Y)
txt(437,31,"My",F)
txt(565,106,"Mz",F)
txt(158,222,"危险截面",D,19)
txt(467,225,"正交弯矩分量",D,18)
save("07")

rod()
torque(168)
arrow(280,Y,387,Y)
txt(389,Y-10,"N",F)
couple(280)
section(labels=True)
txt(493,242,"截面端视",D,18)
save("08")

cylinder(40,321,40)
cylinder(321,491,32)
line(40,Y,509,Y,D,1.3,True)
wall()
torque(403)
pointload(491)
txt(47,51,"A")
txt(318,51,"B")
txt(494,51,"C")
txt(176,112,"Φ50")
txt(358,113,"Φ40",size=19)
dim(40,321,"400",216)
dim(321,491,"200",216)
txt(554,238,"mm",D,18)
save("09")

rod(257,23)
cylinder(237,264,72)
line(236,Y,300,Y,D,1.4,True)
txt(309,131,"O")
dim(40,251,"240 mm",216)
ellipse(451,Y,80,80,"#ebfaf5")
ellipse(451,Y,14,14,"#a8dfd3")
line(363,Y,545,Y,D,1.4,True)
line(451,35,451,211,D,1.4,True)
txt(434,151,"O")
arrow(531,Y,454,Y)
arrow(531,Y,531,222)
txt(496,Y-15,"0.75F",F,19)
txt(558,211,"F",F)
txt(445,240,"端视",D,18)
save("10")

rod(435)
pointload(435)
torque(328)
for dy,lab in [(-33,"+60 MPa  拉"),(33,"−60 MPa  压")]:
    ellipse(62,Y+dy,5,5,T,T)
    line(62,Y+dy,100,Y+2*dy,T)
    txt(166,Y+2.4*dy+7,lab,T)
txt(300,242,"两点切应力大小均为 40 MPa",K,20)
save("05-solution")

section(115,74)
for k,n in [(1,"B"),(-1,"A")]:
    ellipse(115,Y+k*74,4,4,K)
    txt(115,Y+k*96+6,n)
line(115,48,481,48,D,1.2,True)
line(115,196,550,196,D,1.2,True)
line(367,30,367,213)
path("M367 48 H271 L527 196 H367Z",T,2,"#9fdcca")
for i in range(9):
    y=48+18.5*i
    line(367,y,271+32*i,y,T)
txt(275,32,"−60",T)
txt(535,171,"+100",T)
txt(411,241,"正应力 / MPa",K,20)
save("08-solution")

section(129,66)
arrow(129,Y,69,Y)
arrow(129,Y,129,Y+80)
line(69,Y,69,Y+80,D,1.6,True)
line(69,Y+80,129,Y+80,D,1.6,True)
arrow(129,Y,69,Y+80,T)
txt(94,108,"0.75F",F,18)
txt(152,201,"F",F)
txt(67,229,"1.25F",T)
section(439,76)
# Screen y increases downward. The neutral axis is orthogonal to the load diameter.
path("M373 72.5L505 171.5", D, 2.4, extra='id="neutral-axis" stroke-dasharray="7 5"')
path("M393.4 182.8L484.6 61.2", T, 3.5, extra='id="critical-diameter"')
path("M446.2 112.4l9.6 7.2 -7.2 9.6", D, 1.8)
for x,y in [(393.4,182.8),(484.6,61.2)]:
    ellipse(x,y,6,6,F,F)
txt(515,41,"危险点",F,18)
txt(353,212,"危险点",F,18)
line(505,171.5,550,171.5,D,1.6)
txt(549,197,"中性轴",D,18)
save("10-solution")
