"""Draw the original ten column practice sketches and three worked diagrams."""
from math import pi, sin, cos, atan2
from pathlib import Path

DEST = Path(__file__).resolve().parents[1] / "public" / "mechanics"
INK, MINT, LOAD, CURVE = "#204857", "#bbebdf", "#e9732e", "#05867a"
parts = []


def path(d, color=INK, w=2.5, fill="none", dash=""):
    parts.append(f'<path d="{d}" stroke="{color}" stroke-width="{w}" fill="{fill}" stroke-dasharray="{dash or "none"}"/>')


def line(x,y,a,b,c=INK,w=2.5,dash=""):
    path(f"M{x} {y}L{a} {b}",c,w,dash=dash)


def dot(x,y,r=7,fill="white"):
    parts.append(f'<circle cx="{x}" cy="{y}" r="{r}" stroke="{INK}" stroke-width="2.5" fill="{fill}"/>')


def label(x,y,s,c=INK,size=21,anchor="middle"):
    parts.append(f'<text x="{x}" y="{y}" fill="{c}" font-size="{size}" text-anchor="{anchor}">{s}</text>')


def arrow(x,y,X,Y,c=LOAD,w=4,h=13):
    t=atan2(Y-y,X-x)
    a,b=h*cos(t),h*sin(t)
    u,v=X-a,Y-b
    line(x,y,u,v,c,w)
    path(f"M{X} {Y}L{u-.45*b:.2f} {v+.45*a:.2f}L{u+.45*b:.2f} {v-.45*a:.2f}Z",c,1,c)


def measure(x,y,X,Y,name,off=0):
    arrow(x,y,X,Y,INK,1.5,9)
    arrow(X,Y,x,y,INK,1.5,9)
    if y==Y:
        for p in (x,X):
            line(p,y-10,p,y+10,INK,1.4)
        label((x+X)/2,y-9 if not off else y+off,name)
    else:
        for p in (y,Y):
            line(x-10,p,x+10,p,INK,1.4)
        label(x-10,(y+Y)/2+7,name,anchor="end")


def rod(x,y,X,Y,w=14):
    line(x,y,X,Y,INK,w+4)
    line(x,y,X,Y,MINT,w)


def pin(x,y):
    path(f"M{x} {y}l-16 21h32Z",fill="#e4f8f5")
    line(x-23,y+21,x+23,y+21)
    for i in range(-16,24,8):
        line(x+i,y+21,x+i-6,y+28,INK,1.6)
    dot(x,y)


def guide(x,y):
    path(f"M{x} {y}l20 -12v24Z",fill="#e4f8f5")
    for k in (-7,7):
        dot(x+25,y+k,4)
    line(x+30,y-18,x+30,y+18)
    dot(x,y)


def column(x,l="L",force="P",fixed=False,top=65,bot=230,w=14):
    rod(x,top,x,bot,w)
    if fixed:
        line(x-36,bot,x+36,bot,INK,4)
        for i in range(-28,36,9):
            line(x+i,bot,x+i-9,bot+10,INK,2)
    else:
        guide(x,top)
        pin(x,bot)
    arrow(x,top-54,x,top-10)
    label(x+17,top-28,force,LOAD,22,"start")
    if l:
        measure(x-42,top,x-42,bot,l)


def mode(x,n):
    line(x,65,x,230,INK,1.7,"6 6")
    path("M"+" ".join(f"{x+49*sin(n*pi*i/80):.2f},{230-i*165/80:.2f}" for i in range(81)),CURVE,4)
    pin(x,230)
    guide(x,65)


def save(key):
    svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 290" width="540" height="290" stroke-linecap="round" stroke-linejoin="round" font-family="Arial,Microsoft YaHei,PingFang SC,sans-serif">
"""
    (DEST / f"pilot-column-{key}.svg").write_text(svg+"\n".join(parts)+"\n</svg>\n",encoding="utf8")
    parts.clear()


column(142,top=148,w=10)
column(398,"2L",top=66,w=20)
label(216,199,"d")
label(474,156,"2d")
label(142,282,"甲杆")
label(398,282,"乙杆")
save("01")

column(220)
label(182,46,"B")
label(183,248,"A")
arrow(336,200,336,82,INK,2)
arrow(336,200,446,200,INK,2)
label(336,68,"x")
label(462,206,"v")
save("02")

mode(210,1)
measure(165,65,165,230,"L")
line(210,147.5,345,147.5,INK,1.5,"4 5")
dot(259,147.5,5,CURVE)
label(390,140,"中点")
label(390,170,"侧移最大",CURVE)
label(210,37,"第一阶",CURVE)
save("02-solution")

column(202,"2 m",fixed=True)
label(377,72,"自由端")
label(377,237,"固定端")
line(221,65,319,65,INK,1.6,"6 6")
line(252,230,319,230,INK,1.6,"6 6")
save("03")

column(153,"1.8 m")
path("M351 65h64v128h-64Z",fill=MINT)
arrow(339,129,468,129,INK,2)
arrow(383,214,383,34,INK,2)
label(481,136,"y")
label(383,21,"z")
measure(327,65,327,193,"60")
measure(351,226,415,226,"30",25)
label(383,280,"单位 mm",size=18)
save("04")

column(188,"800 mm")
dot(395,145,66,MINT)
measure(329,145,461,145,"40 mm")
label(395,250,"实心圆截面")
save("05")

rod(150,215,270,55)
rod(270,55,390,215)
pin(150,215)
pin(390,215)
dot(270,55)
line(270,65,270,231,INK,1.6,"6 6")
line(120,55,246,55,INK,1.4,"5 5")
arrow(270,9,270,46)
label(291,31,"P",LOAD)
label(242,48,"C")
label(126,209,"A")
label(415,209,"B")
measure(98,55,98,215,"1.6 m")
measure(150,254,270,254,"1.2 m",26)
measure(270,254,390,254,"1.2 m",26)
save("06")

line(270,134,270,275,INK,1.6,"6 6")
arrow(270,16,270,128)
arrow(174,262,266,139,CURVE)
arrow(366,262,274,139,CURVE)
dot(270,134)
label(247,60,"P",LOAD)
label(300,130,"C")
label(156,212,"N",CURVE)
label(382,212,"N",CURVE)
label(412,44,"节点受力")
save("06-solution")

column(165,"L","80 kN")
label(380,106,"A = 1200 mm²")
label(380,156,"最小 i = 20 mm")
label(380,206,"安全系数 ≥ 2",CURVE)
save("07")

rod(250,104,250,230)
rod(50,104,450,104,16)
pin(50,104)
pin(250,230)
dot(250,104)
arrow(150,50,150,92)
label(102,72,"20 kN",LOAD)
arrow(366,50,366,92)
label(416,72,"60 kN",LOAD)
measure(50,33,366,33,"x")
for x,s,y in [(28,"A",98),(475,"B",110),(271,"C",134),(285,"D",248)]:
    label(x,y,s)
measure(50,177,150,177,"1 m")
measure(150,177,237,177,"1 m")
measure(263,177,450,177,"2 m")
measure(501,104,501,230,"2 m")
line(48,142,48,196,INK,1.5,"5 4")
line(150,119,150,210,INK,1.5,"5 4")
line(451,119,451,210,INK,1.5,"5 4")
save("08")

for solution in (False,True):
    if solution:
        mode(136,2)
        mode(389,1)
        label(136,35,"两个半波",CURVE)
        label(389,35,"一个半波",CURVE)
    else:
        column(136,"4 m")
        column(389,"4 m")
    for side in (-1,1):
        p = 136 + side * 16
        dot(p,147.5,6)
        line(p+side*7,137,p+side*7,158,INK,2.5)
    label(218,156,"侧撑",size=19)
    label(136,282,"沿 y 向侧移")
    label(389,282,"沿 z 向侧移")
    save("09-solution" if solution else "09")

column(139,"3.6 m","36 kN")
dot(386,139,82,MINT)
dot(386,139,62)
measure(304,236,468,236,"D = 80 mm",29)
line(442,97,481,55,INK,1.8)
label(492,50,"t")
dot(442,97,3,INK)
save("10")
