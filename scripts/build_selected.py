"""生成精选练习和 SVG。使用 Python 3.11 从项目根目录运行。"""
import math, json, sys, re
from pathlib import Path
from html import escape
root=Path(__file__).resolve().parents[1]
topic_ids="conventions strength-rigidity model-units force-system normal-force isolation projection moment reduction reactions internal-hinge axial-force stress tension-test allowable elongation joint-shift axial-compatibility pin-shear bearing fillet-weld transmission-torque circular-shaft-shear shaft-diameter relative-twist fixed-shaft-reactions section point-load-segments beam-critical-cuts beam-load-derivatives beam-uniform-extrema neutral-axis-curvature bending-section-modulus unequal-edge-stresses shear-first-moment shear-section-choice beam-deflection-curve deflection-integration deflection-superposition beam-redundant-support stress-element inclined-plane-stress mohr-circle-extremes three-dimensional-hooke-law failure-criteria biaxial-bending axial-force-and-bending no-tension-core combined-torsion-strength pinned-column-buckling effective-length-slenderness buckling-regimes buckling-safety-factor first-moment-centroid section-inertia-radius parallel-axis-tee steel-section-tables solution-path validity-checks diagram-checklist joint-projection integrated-checks boundary-strategies edge-envelope".split()
bank=root/'src/modules/content/pilot'
out=root/'public/mechanics'
def write(path,s):
    if '--check' in sys.argv:
        assert path.read_text(encoding='utf8')==s, path
    else:
        path.write_text(s,encoding='utf8')
ink,mint,green,orange='#214655','#cdf1e8','#007d71','#e46b27'
def L(x,y,a,b,c=ink,w=2,d=''):
    return f'<path d="M{x} {y}L{a} {b}" stroke="{c}" stroke-width="{w}" stroke-dasharray="{d or "none"}"/>'
def P(points,fill=mint,c=ink):
    return f'<polygon points="{points}" fill="{fill}" stroke="{c}" stroke-width="2"/>'
def R(x,y,w,h,f=mint):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" stroke="{ink}" stroke-width="2" fill="{f}"/>'
def C(x,y,r=5,f='white'):
    return f'<circle cx="{x}" cy="{y}" r="{r}" stroke="{ink}" stroke-width="2" fill="{f}"/>'
def T(x,y,s,c=ink,z=18):
    return f'<text x="{x}" y="{y}" font-size="{z}" fill="{c}" text-anchor="middle">{escape(str(s))}</text>'
def A(x,y,a,b,c=orange):
    theta=math.degrees(math.atan2(b-y,a-x))
    return L(x,y,a,b,c,2.4)+f'<path transform="translate({a} {b}) rotate({theta})" fill="{c}" d="M0 0L-11 -4V4Z"/>'
def F(x,y,s,dx=23):
    return A(x,y-54,x,y-6)+T(x+dx,y-40,s,orange)
def W(x,y,h=74):
    return L(x,y-h/2,x,y+h/2,ink,3)+''.join(L(x,y+k,x-9,y+k+8,ink,1.3) for k in range(-h//2,h//2,8))
def floor(x,y):
    return L(x-23,y,x+23,y)+''.join(L(x+k,y,x+k-6,y+7,ink,1.2) for k in range(-16,23,8))
def pin(x,y,roller=False):
    return P(f'{x},{y} {x-13},{y+18} {x+13},{y+18}')+C(x,y)+(C(x-7,y+22,3)+C(x+7,y+22,3) if roller else '')+floor(x,y+(25 if roller else 18))
def joint(x,y):
    return C(x,y,6)+C(x,y,2,ink)
def D(x,b,y,s):
    m=(x+b)/2
    return L(x,y-9,x,y+9,green,1)+L(b,y-9,b,y+9,green,1)+L(x,y,b,y,green,1)+T(m,y-5,s,green,16)
def Q(x,b,y,s):
    n=max(3,round((b-x)/28))
    return L(x,y-38,b,y-38,orange)+''.join(A(x+(b-x)*i/n,y-38,x+(b-x)*i/n,y-6) for i in range(n+1))+T((x+b)/2,y-47,s,orange)
def arc(x,y,r=25,sign=1):
    # Positive sign denotes clockwise on the page. Arrow is tangent at its tip.
    return f'<path d="M{x-r} {y}a{r} {r} 0 1 {int(sign>0)} {r} {r*sign}" stroke="{orange}" stroke-width="2.6" fill="none"/><path fill="{orange}" d="M{x} {y+sign*r}l11 -4v8Z"/>'
def B(x=48,b=432,y=100):
    return R(x,y-4,b-x,8)+pin(x,y)+pin(b,y,True)
def shaft(xs,torques,ends='',y=99):
    a,b=xs[0],xs[-1]
    s=R(a,y-14,b-a,28)+L(a-7,y,b+7,y,ink,1,'8 4 2 4')
    for i,(x,t) in enumerate(zip(xs,torques)):
        s+=T(x,y+47,chr(65+i))
        if t:
            # Signed double-headed axial vectors distinguish torque from a bending couple.
            u=1 if t[0]=='+' else -1
            s+=A(x-24*u,y,x+24*u,y)+A(x-24*u,y,x+14*u,y)+T(x,48,t,orange)
        if str(i) in ends:s+=W(x,y,72)
    return s
def diag(values,ys):
    s=''
    for (name,pts),y in zip(values,ys):
        s+=L(46,y,440,y)+T(23,y+6,name)
        for (x,v,t),(b,u,_) in zip(pts,pts[1:]):
            s+=L(x,y-v,b,y-u,green,2.7)
        for x,v,t in pts:
            if t:s+=T(x-21 if t=='4' else x,y-v+(-13 if t=='4' else -5 if v>0 else 17),t,green,15)
    return s
def plate():
    return R(190,44,100,100)
def post(x=240,y=50,b=172):
    return R(x-6,y,12,b-y)+pin(x,b)+C(x,y)+F(x,y+12,'P')
def slide(x,y):
    return C(x,y)+P(f'{x},{y} {x+16},{y-11} {x+16},{y+11}')+C(x+20,y,3)+L(x+24,y-22,x+24,y+22)
figs={}
rows=[]
groups={}
def group(key,label,title):
    global g
    g=key
    groups[key]=dict(id=key,label=label,title=title,items=[])
def svg(key,title,s):
    figs[key]=dict(width=480,height=220,alt=title)
    write(out/(key+'.svg'),f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 220" width="480" height="220" font-family="Cambria,Microsoft YaHei,sans-serif" stroke-linejoin="round"><title>{escape(title)}</title>{s}</svg>\n')
def add(title,ref,topics,fig,content,opts='',ans='',solution='',alt=''):
    n=len(groups[g]['items'])+1
    key=f'select-{g}-{n:02d}'
    stem,result,steps,trap=content.strip().splitlines()
    if ref:
        key+='-v2'
    source='讲义模型改编题' if ref in ('L',None) else '教材配套题 · 《精编工程力学习题同步解答》'+ref
    difficulty='easy' if g=='base' else 'medium' if n<=2 else 'hard'
    if key=='select-base-02':source='基础辨析题'
    qtype='multiple' if len(ans)>1 else 'single' if opts else 'drawing' if solution else 'calculation'
    # A vertical bar inside inline math is an absolute value, not a step break.
    parts=re.split(r'\|(?=(?:[^$]*\$[^$]*\$)*[^$]*$)',steps)
    assert all(x.count('$')%2==0 for x in [stem,result,trap,*parts]),key
    expl='\n\n'.join(f'**{i}.** {s}' for i,s in enumerate(parts,1))
    q=dict(id=key,topicIds=[topic_ids[t] for t in topics],version=1,aiAssisted=True,type=qtype,difficulty=difficulty,score=5 if opts else 12 if n<=2 else 16,stem=stem,options=opts.split('|') if opts else [],answer=list(ans) if ans else [result],explanation=expl+('\n\n'+result if opts else '')+'\n\n**易错点**　'+trap,source=source)
    rows.append(q)
    groups[g]['items'].append(dict(title=title,question=q))
    svg(key,title+'示意图'+('，'+alt if alt else ''),fig)
    if solution:svg(key+'-solution',title+'解答图',solution)

group('base','基础辨析','模型与条件辨析')
add('双光滑面夹持圆盘',None,[4,5,6],
    L(144,25,144,190)+L(85,210,394,31.6)+C(205,70.28,61,mint)+C(205,70.28,2)+F(205,129,'G')+L(310,80,406,80,ink,1,'4 3')+T(370,72,'30°'),r"""
重 $6\,\mathrm{kN}$ 的圆盘静止在光滑竖墙与向右上升的 $30^\circ$ 光滑斜面之间。斜面反力与墙面反力大小依次为多少（单位 $\mathrm{kN}$）？
斜面承担全部竖向力，墙面承担其水平分量。
两接触反力沿各自法线并通过圆心。设斜面反力为 $N$，它向左上，与竖直夹角 $30^\circ$。|竖向有 $N\cos30^\circ=6$，横向有 $H=N\sin30^\circ$。所以 $N=4\sqrt3$，$H=2\sqrt3$。
墙面反力水平向右，不能参与竖向分担。
""",r'$6,\ 3$|$4\sqrt3,\ 2\sqrt3$|$2\sqrt3,\ 4\sqrt3$|$12,\ 6\sqrt3$','B')
add('三角分布力与等效力偶',None,[0,2,3,7,8],R(60,128,360,8)+L(60,128,420,38,orange)+''.join(A(60+40*i,128-10*i,60+40*i,127) for i in range(2,10))+T(376,30,'9 kN/m',orange)+T(52,155,'O')+D(60,420,187,'3 m'),r"""
长 $3\,\mathrm m$ 的水平杆从左端 O 起受到由零线性增至 $9\,\mathrm{kN/m}$ 的竖直向下载荷。把它向 O 简化，逆时针为正，主矢的竖向分量和主矩是哪一组？向上为正，单位分别为 $\mathrm{kN}$ 和 $\mathrm{kN\cdot m}$。
合力向下，关于 O 顺时针。
载荷图的面积给出 $R_y=-9\times3/2=-13.5$。|形心距小端 $2L/3=2\,\mathrm m$，故 $M_O=R_y(2)=-27$。也可由 $-\int_0^3 3x^2\,dx$ 校核。
三角形的三分之一长度应从载荷较大端量起。
""",'$-13.5,-13.5$|$-27,-40.5$|$-13.5,-27$|$13.5,27$','C')
add('卸载残余应变',None,[13,15,58],A(65,174,430,174,ink)+A(65,174,65,22,ink)+L(65,174,132,62,green,3)+L(132,62,238,62,green,3)+L(238,62,334,42,green,3)+C(334,42)+T(35,35,'σ')+T(432,197,'ε')+T(334,25,'P')+D(65,334,201,'0.006'),r"""
标距 $100\,\mathrm{mm}$ 的试样在塑性阶段 P 点工程应力为 $300\,\mathrm{MPa}$，总应变为 $0.006$。按初始弹性模量 $200\,\mathrm{GPa}$ 直线卸载到零，应保留多少伸长？
完全卸载后试件仍有 $0.45\,\mathrm{mm}$ 永久伸长。
先统一为 MPa，卸载恢复量 $\Delta\varepsilon=300/200000=0.0015$。|残余应变为 $0.006-0.0015=0.0045$。用初始标距乘残余应变，得 $0.45\,\mathrm{mm}$。
塑性阶段不能用总应变直接乘初始模量求应力。
""",'$0.15$ mm|$0.45$ mm|$0.60$ mm|$0.75$ mm','B')
add('零弯矩段的端点位移',None,[36,38,58],B(54,294)+R(294,96,132,8)+Q(54,294,100,'q')+T(255,145,'B')+T(433,90,'C')+D(294,426,175,'0.75 m'),r"""
简支梁右端无载外伸 $BC=0.75\,\mathrm m$，支座 B 不沉降。已知 B 处截面逆时针转过 $0.004\,\mathrm{rad}$，忽略剪切变形。下列判断哪些成立？
C 向上移动 $3\,\mathrm{mm}$。
从自由端取段，BC 上 $V=M=0$，故 $w''=0$。|取向上为正，$w_B=0$，$\theta_B=+0.004$。梁在 B 处连续，$w_C=w_B+\theta_B L=+0.003\,\mathrm m$。
曲率为零只表明这一段是直线，直线可以倾斜。
""",'BC 段曲率为零|向下 3 mm|向上 3 mm|BC 段转角为零','AC')
add('静矩与惯性半径',None,[53,54],R(190,30,100,150)+L(126,105,353,105,ink,1,'6 4')+T(369,110,'z')+T(155,65,'120')+D(190,290,199,'80 mm')+T(316,32,'mm'),r"""
宽 $80\,\mathrm{mm}$、高 $120\,\mathrm{mm}$ 的实心矩形，$z$ 为水平形心轴。整个截面对 $z$ 的静矩与惯性半径分别为多少？
静矩为零，惯性半径为 $20\sqrt3\,\mathrm{mm}$。
因为 $z$ 穿过形心，$S_z=A\bar y=0$。|由 $I_z=bh^3/12$ 及 $A=bh$ 得 $i_z=\sqrt{I_z/A}=h/\sqrt{12}$。代入高度 $120$ mm。
静矩的上下两部分正负抵消，二次矩中的距离平方不会抵消。
""",r'$0,\ 0$|$0,\ 20\sqrt3\,\mathrm{mm}$|$0,\ 40\sqrt3\,\mathrm{mm}$|$576000\,\mathrm{mm^3},\ 60\,\mathrm{mm}$','B')
add('横向约束与厚度应力',None,[43,58],R(124,69,232,70)+R(106,55,268,14,'#e5ecee')+R(106,139,268,14,'#e5ecee')+A(120,104,45,104)+A(360,104,435,104)+T(240,38,'刚板 · 法向连接')+T(240,190,'x 水平，z 竖直'),r"""
板材承受 $\sigma_x=100\,\mathrm{MPa}$ 的均匀拉应力，$\sigma_y=0$。两刚板保持间距，法向连接可传拉力、切向可滑动。若 $\nu=0.3$，要使 $\varepsilon_z=0$，需要怎样的 $\sigma_z$？
需要 $30\,\mathrm{MPa}$ 的拉应力。
各向同性线弹性材料有 $E\varepsilon_z=\sigma_z-\nu(\sigma_x+\sigma_y)$。|置零得 $\sigma_z=0.3(100+0)=30\,\mathrm{MPa}$。自由受拉时板会变薄，因此约束必须沿厚度向外拉。
只有光滑接触而无法传拉力时，板会脱离接触，不能强设零应变。
""",'压 30 MPa|零|拉 30 MPa|拉 100 MPa','C')

group('statics','平面平衡','多构件平衡与连接设计')
add('平面力系向原点简化','2.12',[3,7,8,57],
    A(33,104,452,104,ink)+A(235,190,235,16,ink)+T(455,124,'x')+T(255,22,'y')+T(248,124,'O')+
    A(295,64,338,21)+A(235,44,134,44)+A(85,104,85,162)+A(295,164,161,164)+arc(185,107,20)+T(359,27,'F₁')+T(118,43,'F₂')+T(62,162,'F₃')+T(145,179,'F₄')+T(170,78,'M')+T(328,83,'(20,20)')+T(263,42,'(0,30)')+T(81,93,'(−50,0)')+T(325,184,'(20,−30)'),r"""
如图，坐标单位 mm。$F_1=40\sqrt2$ N，与 $x$ 轴正向成 $45^\circ$ 斜向右上。$F_2=80$ N、$F_4=110$ N 均向左，$F_3=40$ N 向下。顺时针力偶 $M=2000$ N·mm。求向 O 简化的结果、合力大小、方向及作用线方程。
$F'_{Rx}=-150$ N，$F'_{Ry}=0$，$M_O=-900$ N·mm。合力 $150$ N，水平向左，作用线 $y=-6$ mm。
$F'_{Rx}=40-80-110=-150$ N，$F'_{Ry}=40-40=0$。|$M_O=80\times30+40\times50-110\times30-2000=-900$ N·mm。|合力水平向左，$|y|=900/150=6$ mm，位于 O 下方。
$F_1$ 的作用线过 O，对 O 的矩为零。
""")
add('盖板连接的焊缝长度','4.20',[20,14,2],
    R(66,73,346,76)+L(239,73,239,149)+R(130,82,218,58,'#ffffff')+L(130,82,348,82,green,5)+L(130,140,348,140,green,5)+L(239,83,239,140,ink,1,'4 3')+A(66,110,10,110)+A(412,110,468,110)+T(32,97,'F')+T(444,97,'F')+D(130,348,182,'l')+T(194,117,'盖板')+T(240,43,'上下对称 · 各两条侧焊缝'),r"""
图示焊接接头受轴向力 $F=300$ kN。上下盖板厚度 $t=5$ mm，焊脚 $h_f=5$ mm，焊缝许用切应力 $110$ MPa。上下共四条焊缝，求焊缝长度 $l$。
$l\ge395.7$ mm，取 $l=400$ mm。
每条焊缝的剪力 $F_s=F/4=75$ kN。|剪切面积 $A_h=h_f(l/2-h_f)\cos45^\circ$。|$\tau=75000/[5(l/2-5)\cos45^\circ]\le110$ MPa，解得 $l\ge395.7$ mm。
接头单侧用于传力的有效长度为 $l/2-h_f$。
""")
add('二力杆支承的外伸梁','L',[5,6,9,10],
    W(60,118,180)+R(60,61,320,8)+L(60,202,300,65,ink,5)+joint(60,65)+joint(60,202)+joint(300,65)+Q(60,380,65,'q')+T(39,61,'C')+T(36,201,'A')+T(313,90,'B')+T(232,87,'30°')+D(60,300,179,'2.4 m')+D(300,380,179,'0.8 m'),r"""
水平梁在 C 处铰接于墙，全长 $3.2$ m，承受向下的均布载荷 $q$。二力杆 AB 在距 C 为 $2.4$ m 的 B 点铰接，与梁夹角为 $30^\circ$。求 AB 杆中的力和 C 处支座反力。
AB 受压 $64q/15$，C 处水平向左 $32\sqrt3 q/15$、竖直向上 $16q/15$。长度以 m 代入。
对 C 取矩，$F_{AB}\sin30^\circ\times2.4=3.2q\times1.6$。|$F_{Cx}=F_{AB}\cos30^\circ$（向左），$F_{Cy}=3.2q-F_{AB}\sin30^\circ$（向上）。
外伸段也有均布载荷。
""")
add('带内铰的组合梁','L',[9,10,26,28],
    R(49,88,378,8)+pin(49,92)+pin(175,92,True)+joint(301,92)+'<g transform="rotate(-45 427 92)">'+pin(427,92,True)+'</g>'+Q(49,427,92,'q')+T(26,94,'A')+T(150,112,'C')+T(301,120,'D')+T(449,92,'B')+T(438,151,'45°')+''.join(D(x,x+126,181,'l') for x in [49,175,301]),r"""
组合梁受全长均布载荷 $q$，$AC=CD=DB=l$。A 为固定铰支座，C 为水平面上的活动铰支座，D 为内铰，B 支座反力斜向左上，与竖直方向夹角 $45^\circ$。求各支座反力。
$F_{RB}=\sqrt2 ql/2$，$F_{Ax}=ql/2$ 向右，$F_{Ay}=ql/2$ 向下，$F_{Cy}=3ql$ 向上。
取 DB 段对 D 取矩，$F_{RB}\cos45^\circ\cdot l=ql^2/2$。|整体水平平衡给出 $F_{Ax}=F_{RB}\sin45^\circ$。|对 A 取矩，$F_{Cy}l+3l F_{RB}\cos45^\circ=3ql\cdot1.5l$。再由竖向平衡得 $F_{Ay}=-ql/2$（向上为正）。
A 的竖向反力为负，实际方向向下。
""")
add('水平梁端部螺栓强度','4.18',[5,9,18,19,61],
    W(44,97,156)+L(44,26,260,151,ink,5)+R(44,147,216,8)+joint(44,26)+joint(44,151)+joint(260,151)+F(152,151,'F',-20)+T(23,30,'C')+T(23,153,'A')+T(274,150,'B')+T(197,140,'30°')+D(44,152,198,'l/2')+D(152,260,198,'l/2')+R(310,47,84,27)+R(310,74,84,54,'white')+R(310,128,84,27)+R(345,33,14,135,'#c0d2d4')+T(431,66,'4 cm')+T(431,107,'8 cm')+T(431,151,'4 cm')+T(362,198,'A 处连接'),r"""
水平梁 AB 的 A 端用螺栓连接，B、C 铰接。$F=50$ kN 作用于跨中，$l=4$ m，BC 与梁成 $30^\circ$。A 处螺栓直径 $20$ mm，中板厚 $8$ cm，两侧各厚 $4$ cm。许用切应力 $80$ MPa，许用挤压应力 $200$ MPa。校核螺栓强度。
$F_A=50$ kN，$\tau=79.6$ MPa，$\sigma_{\rm bs,max}=31.25$ MPa。螺栓强度满足要求。
取 AB 梁，$F_{By}=F/2$，$F_B=F_{By}/\sin30^\circ=F$。$F_{Ay}=F/2$，$F_{Ax}=\sqrt3 F/2$，故 $F_A=F$。|双剪，$\tau=50000/(2\times\pi 20^2/4)=79.6$ MPa，小于 $80$ MPa。|挤压应力 $50000/(20\times80)=31.25$ MPa，小于 $200$ MPa。
中板承受全部挤压力，每块侧板承受一半。
""")

group('axial','轴向变形','轴力、位移与变形协调')
add('等截面竖柱的自重变形','L',[11,12,15,2],R(205,30,70,150)+floor(225,180)+floor(255,180)+A(148,30,148,170,ink)+T(128,125,'x')+L(180,98,300,98,green,2,'5 3')+T(336,103,'截面 A')+T(133,37,'O')+T(320,161,'l')+''.join(A(240,y,240,y+26) for y in (35,79,123)),r"""
等截面竖柱高 $l$，横截面面积 $A$，材料容重 $\gamma$，总重 $G$，弹性模量 $E$。求自重引起的轴力、应力和变形。
$N(x)=-\gamma Ax$，$\sigma(x)=-\gamma x$，$\Delta l=-\gamma l^2/(2E)$。
自柱顶向下取坐标 $x$。截取上段，$N(x)+\gamma Ax=0$。|$\sigma=N/A=-\gamma x$。沿杆长积分，$\Delta l=\int_0^l N(x)/(EA)\,\mathrm dx=-\gamma l^2/(2E)$。
自重引起的轴力随高度变化。负号表示压缩。
""")
add('阶梯杆的总变形与位移','L',[11,12,15,59],W(48,97,92)+R(48,76,240,42)+R(288,86,120,22)+A(95,97,168,97)+A(288,97,218,97)+A(408,97,467,97)+T(126,64,'4P')+T(251,64,'3P')+T(434,70,'2P')+''.join(T(x if x!=48 else 65,140,k) for x,k in zip([48,168,288,408],'OBCD'))+T(348,66,'A')+T(171,35,'2A')+''.join(D(x,x+120,184,'l') for x in (48,168,288)),r"""
阶梯杆 O 端固定，OB、BC、CD 各长 $l=50$ cm。$A_{CD}=10$ cm²，$A_{OC}=20$ cm²，$P=10$ kN，$E=2\times10^5$ MPa。B、C、D 处分别受向右 $4P$、向左 $3P$、向右 $2P$。求 OD 总变形、C 和 D 的位移及最大线应变。
$\Delta_{OD}=0.075$ mm，C 向右 $0.025$ mm，D 向右 $0.075$ mm。$\varepsilon_{\max}=10^{-4}$。
$N_{OB}=3P,\ N_{BC}=-P,\ N_{CD}=2P$。|令 $A=A_{CD}$，$\Delta_{OC}=3Pl/(2EA)-Pl/(2EA)=Pl/(EA)$，$\Delta_{OD}=\Delta_{OC}+2Pl/(EA)=3Pl/(EA)$。|$\varepsilon_{\max}=\varepsilon_{CD}=2P/(EA)=10^{-4}$。
D 的位移为三段变形的代数和。
""",solution=diag([('N',[(48,0,''),(48,60,'3P'),(168,60,''),(168,-20,'−P'),(288,-20,''),(288,40,'2P'),(408,40,''),(408,0,'')])],[115])+''.join(T(x,192,k) for x,k in zip([48,168,288,408],'OBCD')))
add('两杆节点的水平与竖向位移','L',[5,16,60,15],
    W(96,95,166)+L(96,28,326,161,ink,5)+L(96,161,326,161,ink,5)+joint(96,28)+joint(96,161)+joint(326,161)+T(71,30,'A')+T(69,161,'C')+T(352,160,'B')+T(255,148,'30°')+A(326,167,326,191)+T(346,201,'P')+D(96,326,201,'l')+T(225,69,'EA')+T(187,149,'EA'),r'''
图示两杆 AB、BC 的截面面积均为 $A$，弹性模量均为 $E$。BC 水平，长 $l$，AB 与 BC 夹角为 $30^\circ$。节点 B 受竖直向下的力 $P$。求 B 点水平位移和竖向位移。
B 点向左 $\dfrac{\sqrt3 Pl}{EA}$，向下 $\left(\dfrac{8\sqrt3}{3}+3\right)\dfrac{Pl}{EA}$。
由 B 点平衡，$N_{AB}=2P$（拉），$N_{BC}=-\sqrt3 P$（压）。|$\Delta_1=2P\cdot(2l/\sqrt3)/(EA)=4Pl/(\sqrt3 EA)$，$\Delta_2=-\sqrt3 Pl/(EA)$。|水平位移大小为 $|\Delta_2|$。由位移图，$\Delta_{By}=\Delta_1/\sin30^\circ+|\Delta_2|\tan60^\circ=(8\sqrt3/3+3)Pl/(EA)$，方向向下。
水平杆缩短，B 点向左移动。竖向位移还要计入水平位移的投影。
''')
add('对称三杆的轴力分配','L',[16,17,15,57],L(99,26,381,26,ink,4)+''.join(L(x,26,240,159,ink,4)+joint(x,26)+T(x+19 if x==338 else x-19,55,k) for x,k in zip((142,240,338),'BDC'))+joint(240,159)+T(218,176,'A')+A(240,165,240,211)+T(260,202,'F')+T(218,106,'α')+T(260,106,'α')+T(253,71,'l'),r"""
三根铰接杆 BA、DA、CA 的拉压刚度均为 $EA$。AD 竖直，长 $l$，两侧杆与 AD 的夹角均为 $\alpha$。A 端受竖直向下的力 $F$。求各杆轴力。
$N_{AD}=F/(1+2\cos^3\alpha)$，$N_{AB}=N_{AC}=N_{AD}\cos^2\alpha$，三杆均受拉。
由对称性 $N_{AB}=N_{AC}$，$2N_{AB}\cos\alpha+N_{AD}=F$。|节点 A 竖直下移，$\Delta l_{AB}=\Delta l_{AD}\cos\alpha$。|$\dfrac{N_{AB}l}{EA\cos\alpha}=\dfrac{N_{AD}l}{EA}\cos\alpha$，与平衡条件联立。
斜杆原长为 $l/\cos\alpha$。
""")
add('钢管与铜杆的温度应力','L',[17,12,15,58],R(42,49,14,114)+R(284,49,14,114)+R(56,62,228,88)+R(56,69,228,74,'white')+R(56,76,228,60,'#ffe0c5')+T(170,112,'铜杆')+T(170,43,'钢管')+D(56,284,190,'300 mm')+C(383,108,67,mint)+C(383,108,58)+C(383,108,45,'#ffe0c5')+T(383,114,'⌀30'),r"""
外径 $45$ mm、壁厚 $3$ mm 的钢管与直径 $30$ mm 的铜杆同心装配，两端固定在刚性平板上，长 $300$ mm。钢、铜的弹性模量分别为 $210,110$ GPa，线膨胀系数分别为 $12,18$（单位 $10^{-6}/{}^\circ\mathrm C$）。温度从 $20^\circ\mathrm C$ 升至 $170^\circ\mathrm C$，求两者应力和组合件伸长。
钢管拉应力 $91.34$ MPa，铜杆压应力 $51.15$ MPa，伸长 $0.67$ mm。
由平衡得两内力大小相等，记为 $F$。$A_s=\pi(45^2-39^2)/4$，$A_c=\pi30^2/4$。|$\alpha_s\Delta t+F/(E_sA_s)=\alpha_c\Delta t-F/(E_cA_c)$，解得 $F=36157.85$ N。|应力大小分别为 $F/A_s$、$F/A_c$，$\Delta l=(\alpha_s\Delta t+F/(E_sA_s))l=0.67$ mm。
两端平板保证伸长相等，组合件可以整体伸长。
""")

group('shaft','圆轴组合','圆轴拉扭与弯扭组合')
add('多齿轮传动轴的强度','L',[21,22,59],
    shaft([57,185,313,429],['−3 kW','+20 kW','−10 kW','−7 kW']).replace('>D<','>E<').replace('>C<','>D<').replace('>B<','>C<').replace('>A<','>B<')+T(240,192,'d = 50 mm · n = 180 r/min'),r"""
直径 $50$ mm 的等截面钢轴由 $20$ kW 的电动机在 C 处带动，转速 $180$ r/min。齿轮 B、D、E 分别输出 $3,10,7$ kW，许用切应力 $40$ MPa。不考虑弯曲，校核强度。选择最大切应力和校核结论。
$\tau_{\max}=36.75$ MPa，小于 $40$ MPa，满足强度条件。
由 $T=9550P/n$，最大扭矩出现在 CD 段，$T_{\max}=9550(10+7)/180\approx901.95$ N·m。|$\tau_{\max}=T_{\max}/W_p=901.95\times10^3/(\pi50^3/16)\approx36.75$ MPa。
C 两侧传递的功率不同。
""",r'$6.49$ MPa，满足|$36.75$ MPa，满足|$43.23$ MPa，不满足|$21.62$ MPa，满足','B')
add('八齿花键轴的挤压强度','4.6',[19,21,22,61],
    C(131,110,77,mint)+''.join(f'<g transform="rotate({a} 131 110)">'+R(116,25,30,12)+L(117,37,145,37,mint,3)+'</g>' for a in range(0,360,45))+L(38,110,224,110,ink,1,'5 3')+L(131,13,131,207,ink,1,'5 3')+T(336,55,'齿数 8 · 齿宽 9 mm')+T(336,92,'大径 52 mm')+T(336,129,'小径 47 mm')+T(336,166,'配合长度 60 mm'),r"""
矩形花键轴有 $8$ 个齿，大、小径分别为 $52$ mm 和 $47$ mm，齿宽 $9$ mm。轴与轮配合长度 $60$ mm，外力偶矩 $4$ kN·m，许用挤压应力 $140$ MPa。校核花键轴的挤压强度。
每齿挤压力 $20.2$ kN，挤压应力 $135$ MPa，小于 $140$ MPa，满足要求。
各齿对称分担扭矩，$R=(52+47)/4=24.75$ mm，$F_{\rm bs}=4\times10^6/(8R)\approx20.2$ kN。|$A_{\rm bs}=(52-47)\times60/2$，$\sigma_{\rm bs}=20200/A_{\rm bs}\approx135$ MPa。
挤压面高度取两直径之差的一半。
""")
add('两端固定阶梯轴的反力偶','L',[25,24,22,17],
    W(51,100,100)+W(429,100,100)+R(51,75,186,50)+R(237,85,192,30)+L(45,100,437,100,ink,1,'6 4')+A(211,100,268,100)+A(211,100,258,100)+T(236,52,'Mₑ',orange)+T(70,58,'A')+T(240,143,'C')+T(412,58,'B')+T(135,63,'d₁')+T(335,69,'d₂')+D(51,237,185,'l₁')+D(237,429,185,'l₂'),r"""
两端固定的实心圆杆 AB，AC、CB 段的直径为 $d_1,d_2$，长度为 $l_1,l_2$，材料相同。在 C 处作用扭转外力偶 $M_e$。求两端的支反力偶。
两端反力偶均与 $M_e$ 反向。大小 $T_A=\dfrac{I_{p1}/l_1}{I_{p1}/l_1+I_{p2}/l_2}M_e$，$T_B=\dfrac{I_{p2}/l_2}{I_{p1}/l_1+I_{p2}/l_2}M_e$。
平衡方程 $T_A+T_B=M_e$。|两端相对转角为零，$T_A l_1/(GI_{p1})=T_B l_2/(GI_{p2})$。|$T_A/T_B=(I_{p1}/l_1)/(I_{p2}/l_2)$，联立求解。
实心圆轴 $I_p=\pi d^4/32$。
""")
add('空心轴与实心轴的设计','L',[21,23,24,1,57],
    R(60,77,120,44)+R(60,82,120,34,'white')+R(180,82,240,34)+L(50,99,430,99,ink,1,'6 4')+''.join(A(x-20*u,99,x+20*u,99)+A(x-20*u,99,x+10*u,99)+T(x,51,v)+T(x,145,k) for x,u,v,k in zip([60,180,420],[-1,1,-1],['6 kW','10 kW','4 kW'],'ABC'))+D(60,180,192,'0.5 m')+D(180,420,192,'1 m'),r"""
AB 为空心轴，长 $0.5$ m，内外径比 $0.8$，外径 $D$。BC 为实心轴，长 $1$ m，直径 $d$，忽略过渡段。转速 $50$ r/min，B 输入 $10$ kW，A、C 分别输出 $6,4$ kW。$[\tau]=80$ MPa，$[\theta]=1^\circ/\mathrm m$，$G=80$ GPa。设计两段直径，求 $\varphi_{AB}$ 和 $\varphi_{AC}$。
$D=62$ mm，$d=49$ mm，$\varphi_{AB}=-0.48^\circ$，$\varphi_{AC}=0.49^\circ$。
按图中传动方向取 $T_{AB}=-1146$ N·m，$T_{BC}=764$ N·m。|按 $|T|/W_p\le[\tau]$ 及 $|T|/(GI_p)\le[\theta]$ 分别计算，单位扭转角换为弧度。由刚度得 $D\ge61.34$ mm，$d\ge48.59$ mm，取 $62,49$ mm。|由 $\varphi=Tl/(GI_p)$，$\varphi_{AB}=-0.48^\circ$，$\varphi_{BC}=0.97^\circ$，故 $\varphi_{AC}=-0.48^\circ+0.97^\circ=0.49^\circ$。
空心轴的极惯性矩要乘 $1-0.8^4$。
""")
add('手摇卷扬机的许可载荷','10.18',[48,44,32,40,61],
    B(58,278,101)+R(160,53,16,96)+L(58,101,28,101)+L(28,101,28,156)+A(176,116,176,173)+T(197,158,'F₂')+D(58,168,199,'0.4 m')+D(168,278,199,'0.4 m')+C(378,101,56,mint)+C(378,101,5)+L(378,101,434,101)+T(393,80,'0.18 m')+A(434,101,434,193)+T(454,173,'F₂'),r"""
手摇卷扬机的实心圆轴直径 $d=30$ mm，两支承间距 $0.8$ m，卷筒在跨中，半径 $0.18$ m，绳端悬挂载荷 $F_2$。许用应力 $160$ MPa。根据第三强度理论确定最大容许载荷。
$F_2\le1.576$ kN。
以 kN、m 计，$|T|_{\max}=0.18F_2$，$|M|_{\max}=0.2F_2$。|在危险截面，$\sqrt{M^2+T^2}/W\le[\sigma]$，$W=\pi d^3/32$。|$F_2\le W[\sigma]/\sqrt{0.2^2+0.18^2}=1.576$ kN。
危险截面取卷筒靠手柄的一侧。
""")

group('beam','梁与变形','剪力图、弯矩图与变形')
add('简支梁的剪力图和弯矩图','6.3（f）',[26,27,28,29,59],B()+arc(176,100,32,-1)+T(177,54,'Fa',orange)+F(304,100,'2F')+''.join(T(x,148,k) for x,k in zip([48,176,304,432],'ACDB'))+''.join(D(x,x+128,191,'a') for x in (48,176,304)),r"""
简支梁 AB 上 $AC=CD=DB=a$，C 处受逆时针力偶 $Fa$，D 处受竖直向下的集中力 $2F$。作剪力图和弯矩图。
AD 段剪力 $F$，DB 段剪力 $-F$。$M_A=M_B=0$，$M_{C^-}=Fa$，$M_{C^+}=0$，$M_D=Fa$。
两端竖向反力各为 $F$。|剪力在 D 处下跳 $2F$。弯矩在 AC 段线性升至 $Fa$，在 C 处下跳 $Fa$，再从零线性升至 D 处的 $Fa$，最后降为零。
集中力偶使弯矩图突跳，剪力图在此连续。
""",solution=diag([('V',[(48,0,''),(48,27,'F'),(304,27,''),(304,-27,'−F'),(432,-27,''),(432,0,'')]),('M',[(48,0,''),(176,57,'Fa'),(176,0,''),(304,57,'Fa'),(432,0,'')])],[52,187])+''.join(T(x,208,k) for x,k in zip([48,176,304,432],'ACDB')))
add('悬臂梁的最大挠度与转角','L',[36,37,31,62,56],
    W(62,102,118)+R(62,98,346,8)+F(408,102,'P')+T(80,131,'A')+T(408,133,'B')+T(234,82,'EI')+D(62,408,178,'l'),r"""
悬臂梁 AB 的自由端受集中力 $P$，抗弯刚度 $EI$ 为常数。求最大挠度和最大转角。若 $P=50$ kN，$l=3$ m，$E=2\times10^5$ MPa，截面为 36a 工字钢，$I=15760$ cm⁴，求 B 端斜率和挠度。
最大值均在 B 端。$\theta_{\max}=Pl^2/(2EI)\approx7.138\times10^{-3}$ rad，$y_{\max}=Pl^3/(3EI)\approx14.28$ mm，向下。
原点在 A，$y$ 向下为正，$EIy''=-M(x)=P(l-x)$。|由 $y(0)=y'(0)=0$，积分得 $EIy'=Plx-Px^2/2$，$EIy=Plx^2/2-Px^3/6$。|在 $x=l$ 处取最大值，代入 $I=15760\times10^4$ mm⁴。
挠度以向下为正，转角为顺时针。
""")
add('均布载荷下简支梁的极值','L',[29,30,36,37],
    B()+Q(48,432,100,'q')+T(48,150,'A')+T(432,150,'B')+T(240,133,'C')+D(48,240,185,'l/2')+D(240,432,185,'l/2'),r"""
简支梁 AB 跨长 $l$，全跨受均布载荷 $q$，弯曲刚度 $EI$ 为常数。求梁的最大挠度和最大转角及其所在位置。
跨中 $x=l/2$ 处 $y_{\max}=5ql^4/(384EI)$。两端转角绝对值最大，$|\theta|_{\max}=ql^3/(24EI)$。
取 A 为原点，向下为正，$EIy''=-qlx/2+qx^2/2$。|由两端挠度为零，$EIy'=-qlx^2/4+qx^3/6+ql^3/24$。|$EIy=-qlx^3/12+qx^4/24+ql^3x/24$。分别代入跨中和两端。
两端斜率等大反向，跨中转角为零。
""")
add('铸铁梁的合理截面','L',[53,54,55,33,32,63],
    B(36,228,109)+F(132,109,'80 kN',43)+D(36,228,181,'2 m')+R(342,29,14,121)+R(288,150,122,33)+D(288,410,207,'220')+T(382,65,'δ')+L(374,70,356,82)+T(443,112,'280')+T(440,174,'60')+T(296,31,'mm'),r"""
跨长 $2$ m 的简支铸铁梁跨中受向下 $80$ kN 集中力。倒 T 形截面高 $280$ mm，底翼缘宽 $220$ mm、厚 $60$ mm。拉、压许用应力分别为 $30,90$ MPa。按合理截面要求确定腹板厚度 $\delta$，并校核强度。
$\delta=24$ mm，$I_z\approx99.2\times10^6$ mm⁴，最大压应力 $84.7$ MPa，满足强度要求。
最大拉、压应力之比为 $1/3$，$y_1+y_2=280$ mm，得形心距顶面 $y_2=210$ mm。|$(220\delta\times110+60\times220\times250)/(220\delta+60\times220)=210$，解得 $\delta=24$ mm。|平行轴定理得 $I_z=24\times220^3/12+24\times220\times100^2+220\times60^3/12+220\times60\times40^2$。|$M_{\max}=Fl/4=40$ kN·m，$\sigma_{c,\max}=M_{\max}y_2/I_z=84.7$ MPa，小于 $90$ MPa。
翼缘在下，拉应力所在边距中性轴较近。
""")
add('端部加支座悬臂梁的弯矩图','L',[30,38,39,62,17],
    W(50,100,110)+R(50,96,380,8)+pin(430,100,True)+Q(50,430,100,'q')+T(68,131,'A')+T(456,152,'B')+D(50,430,184,'l'),r"""
梁 AB 长 $l$，弯曲刚度 $EI$ 为常数。A 端固定，B 端为活动铰支座，全长受向下均布载荷 $q$。作梁的弯矩图。
$F_{By}=3ql/8$，$M_A=-ql^2/8$，距 B 端 $3l/8$ 处正弯矩最大，$M_C=9ql^2/128$，$M_B=0$。
撤去 B 支座，以 $F_{By}$ 代替。|由 B 处位移协调 $ql^4/(8EI)=F_{By}l^3/(3EI)$，得 $F_{By}=3ql/8$。|自 B 向左取距离 $s$，$M=F_{By}s-qs^2/2$。剪力为零处 $s=3l/8$，代入得最大正弯矩。
固定端截面弯矩取负号。
""",solution=L(42,117,438,117)+L(48,117,48,197,green,3)+'<path d="M48 197 Q240 -3 432 117" fill="none" stroke="#007d71" stroke-width="3"/>'+L(288,72,288,117,ink,1,'4 3')+T(288,52,'9ql²/128')+T(112,199,'−ql²/8')+T(45,101,'A')+T(451,122,'B')+T(288,141,'C')+D(288,432,183,'3l/8'))

group('stress','应力分析','应力状态与截面校核')
add('斜截面传力与双重限值',None,[12,41,14],R(86,76,308,68)+L(215.37,76,254.63,144,green,3)+A(235,110,330,55,green)+T(341,55,'n')+L(235,110,365,110,ink,1,'5 4')+T(303,102,'30°')+A(86,110,20,110)+A(394,110,460,110)+T(52,90,'P')+T(426,90,'P')+T(240,183,'A = 600 mm²'),r"""
拉杆横截面面积 $600\,\mathrm{mm^2}$，接缝法线与轴线夹角 $30^\circ$。接缝许用正应力 $60$ MPa、许用切应力 $30$ MPa。求许可拉力，并列出该载荷下两种应力的大小。
许可拉力 $24\sqrt3\approx41.57$ kN，正应力 $30\sqrt3\approx51.96$ MPa，切应力 $30$ MPa。
设 $\sigma=P/A$。斜面实际面积 $A/\cos30^\circ$，分解轴力后得 $\sigma_n=0.75\sigma$，$\lvert\tau\rvert=\sqrt3\sigma/4$。|分别解出 $\sigma\le80$ 和 $\sigma\le40\sqrt3$ MPa，后者更严。|乘原截面面积得 $P$，代回两个分量。若按正应力单独设计，切应力将超限。
题给的是法线夹角。分解轴力后还要除以斜面的实际面积。
""")

add('斜截面应力与主平面','L',[40,41,42,44],
    R(180,55,120,120)+A(180,115,109,115)+A(300,115,371,115)+A(240,10,240,55)+A(240,211,240,175)+A(193,43,279,43)+A(288,186,202,186)+A(168,69,168,154)+A(312,162,312,74)+L(180,149.64,300,80.36,green,3)+T(89,120,'40')+T(397,120,'40')+T(216,23,'48')+T(268,205,'48')+T(336,93,'33')+T(202,127,'60°')+T(406,186,'MPa'),r"""
如图，水平拉应力 $40$ MPa，竖向压应力 $48$ MPa，切应力大小 $33$ MPa，右面向上。斜截面法线从水平正向逆时针转 $120^\circ$。求斜截面的正应力和切应力、面内主应力、主切应力及其方位。按切应力对单元体中心顺时针为正。
$\sigma_{120^\circ}=-54.58$ MPa，$\tau_{120^\circ}\approx-21.6$ MPa。面内主应力 $51,-59$ MPa，法线方位 $18.43^\circ,108.43^\circ$。主切应力 $\pm55$ MPa，方位 $63.43^\circ,-26.57^\circ$。
$\sigma_x=40,\ \sigma_y=-48,\ \tau_x=-33$ MPa。代入 $\sigma_\alpha=-4+44\cos2\alpha+33\sin2\alpha$，$\tau_\alpha=44\sin2\alpha-33\cos2\alpha$。|$\alpha_0=\tfrac12\arctan(66/88)=18.43^\circ$，另一主平面与其正交。|应力圆半径 $R=\sqrt{44^2+33^2}=55$ MPa，主应力为 $-4\pm55$ MPa。主切应力面与主平面成 $45^\circ$。
图中 $60^\circ$ 是斜截面与竖边的夹角。
""")
add('工字钢梁的交界处强度','L',[34,35,56,32,40,61,44],
    B(36,286,112)+F(78,112,'200 kN',-37)+F(244,112,'200 kN',36)+R(335,30,85,9.6)+R(374.5,39.6,6,167.2)+R(335,206.8,85,9.6)+T(378,22,'122')+T(448,46,'13.7')+T(445,116,'280')+T(349,105,'8.5')+L(352,112,374,120)+D(36,286,196,'2.50 m')+T(79,160,'0.42')+T(244,160,'0.42')+T(28,98,'A')+T(296,98,'B')+T(78,137,'C')+T(244,137,'D'),r"""
Q235 工字钢简支梁跨度 $2.50$ m。C、D 两处各受 $200$ kN 集中力，$AC=DB=0.42$ m。截面高 $280$ mm，翼缘宽 $122$ mm、厚 $13.7$ mm，腹板厚 $8.5$ mm。$[\sigma]=170$ MPa，$[\tau]=100$ MPa。校核梁的强度。
$\sigma_{\max}\approx166.27$ MPa，$\tau_{\max}\approx96.59$ MPa。翼缘与腹板交界处 $\sigma_{r3}\approx210.76$ MPa，大于 $170$ MPa，强度不满足。
$V_{\max}=200$ kN，$M_{\max}=84$ kN·m。截面 $I_z\approx70.73\times10^6$ mm⁴。|$\sigma_{\max}=M_{\max}\times140/I_z$，中性轴处 $S_z^*=8.5\times126.3^2/2+122\times13.7\times133.15$，$\tau_{\max}=V_{\max}S_z^*/(8.5I_z)$。|靠支座一侧的交界点，$\sigma=84\times10^6\times126.3/I_z\approx150$ MPa，$\tau=200000\times122\times13.7\times133.15/(8.5I_z)\approx74.03$ MPa。|$\sigma_{r3}=\sqrt{\sigma^2+4\tau^2}\approx210.76$ MPa。
单独校核最大正应力和最大切应力后，还需校核交界处的组合应力。
""")
add('屋架檩条的斜弯曲','10.5',[45,32,63,61,36],
    B(38,258,107)+Q(38,258,107,'q')+D(38,258,178,'4 m')+R(340,67,84,112)+A(343,54,382,123)+T(325,49,'q')+L(382,38,382,198,ink,1,'5 3')+T(367,64,'30°')+T(451,129,'160')+T(407,205,'120'),r"""
简支木檩条跨度 $l=4$ m，均布荷载 $q=2$ kN/m，与截面高度方向成 $30^\circ$。$b=120$ mm，$h=160$ mm，$E=10$ GPa。$[\sigma]=12$ MPa，$[w]=l/150$。校核强度和刚度。
$\sigma_{\max}=11.97$ MPa，$w_{\max}=20.2$ mm，强度和刚度均满足要求。
$M_z=ql^2\cos30^\circ/8$，$M_y=ql^2\sin30^\circ/8$。|$W_z=bh^2/6$，$W_y=hb^2/6$，$\sigma_{\max}=M_z/W_z+M_y/W_y=11.97$ MPa。|$w_y=5ql^4\cos30^\circ/(384EI_z)$，$w_z=5ql^4\sin30^\circ/(384EI_y)$。$w_{\max}=\sqrt{w_y^2+w_z^2}=20.2$ mm，小于 $l/150$。
两个方向的挠度按矢量合成。
""")
add('矩形柱固定端的四角应力','10.15',[46,47,33,63,57],
    R(78,65,72,120)+floor(92,185)+floor(134,185)+A(114,12,114,64)+T(136,32,'F₁')+A(21,65,77,65)+T(41,49,'F₂')+T(183,131,'600')+R(289,42,104,156)+T(273,43,'A')+T(408,43,'B')+T(408,204,'C')+T(273,204,'D')+A(341,120,341,14,ink)+A(341,120,240,120,ink)+T(356,22,'y')+T(234,105,'z')+C(367,120,5,orange)+T(370,105,'F₁')+T(366,174,'25')+L(341,154,367,154,green),r"""
矩形柱高 $600$ mm，底面沿 $y,z$ 分别长 $150,100$ mm。顶面 $y=0,z=-25$ mm 处有竖直向下的 $F_1=25$ kN，另有沿负 $y$ 方向的水平力 $F_2=5$ kN 通过顶面中心。求固定端 A、B、C、D 各点的正应力。右图为截面坐标。
$\sigma_A=8.83$ MPa，$\sigma_B=3.83$ MPa，$\sigma_C=-12.17$ MPa，$\sigma_D=-7.17$ MPa。
$\sigma=-F_1/A+25F_1z/I_y+600F_2y/I_z$。|$I_y=150\times100^3/12$，$I_z=100\times150^3/12$，中性轴方程为 $15z+32y=500$。|按 $(y,z)$ 代入 $A(75,50),B(75,-50),C(-75,-50),D(-75,50)$，得 $\sigma=-1.67\pm2.5\pm8$ MPa。
坐标以截面形心为原点。中性轴通过截面内部，截面出现拉应力。
""")

group('column','压杆稳定','压杆稳定与结构许可载荷')
def hinged(x,y,b):
    return R(x-5,y,10,b-y)+pin(x,b)+slide(x,y)+joint(x,y)+A(x,y-38,x,y-7)+T(x-18,y-16,'P',orange)
add('蒸汽机活塞杆的稳定性','11.13',[49,50,51,52,58],
    R(96,98,288,10)+pin(96,103)+pin(384,103,True)+A(24,103,89,103)+A(456,103,391,103)+T(53,89,'F')+T(427,89,'F')+T(96,83,'A')+T(384,83,'B')+T(240,58,'d = 75 mm')+D(96,384,179,'1 800 mm'),r"""
蒸汽机活塞杆 AB 承受压力 $F=120$ kN，$l=1800$ mm，圆截面直径 $75$ mm。按两端铰支计算，材料为 Q235 钢，$E=210$ GPa，$\sigma_p=240$ MPa，规定稳定安全系数为 $8$。校核稳定性。
$\lambda=96$，$F_{\rm cr}=993.55$ kN，$n=8.28>8$，满足稳定性要求。
$\mu=1$，$\lambda=4l/d=96$。|$\lambda_p=\pi\sqrt{E/\sigma_p}=92.9$，$\lambda>\lambda_p$，为大柔度压杆。|欧拉公式 $F_{\rm cr}=\pi^2 E(\pi d^4/64)/l^2=993.55$ kN，$n=993.55/120=8.28$。
柔度与比例极限对应的临界柔度比较后再选公式。
""")
add('连杆在两个平面内的稳定性','11.9',[50,51,52,58],
    R(76,51,14,118)+joint(83,51)+joint(83,169)+A(83,9,83,44)+A(83,210,83,176)+T(141,114,'600')+R(225,47,46,115)+T(248,184,'12')+T(295,111,'30')+T(389,83,'xy 两端铰支')+T(389,138,'xz 两端固定'),r"""
矩形截面钢质连杆长 $0.6$ m，沿 $y,z$ 方向的尺寸分别为 $30,12$ mm。连杆在 $xy$ 平面内可视为两端铰支，在 $xz$ 平面内可视为两端固定。材料为 Q235 钢。分别用直线和抛物线经验公式求临界载荷。
直线公式得 $74.52$ kN，抛物线公式得 $66.24$ kN。
两平面柔度分别为 $600\sqrt{12}/30=69.3$ 和 $0.5\times600\sqrt{12}/12=86.6$。取较大值 $86.6$。|直线公式 $\sigma_{\rm cr}=304-1.12\times86.6\approx207$ MPa，$F_{\rm cr}=207\times360=74520$ N。|抛物线公式 $\sigma_{\rm cr}=235-0.0068\times86.6^2\approx184$ MPa，$F_{\rm cr}=184\times360=66240$ N。
两个方向的计算长度不同。原解将临界应力取整后再计算载荷。
""")
add('三种截面的欧拉临界力','11.2',[49,50,54,56],
    R(59,49,12,124)+pin(65,173)+slide(65,49)+joint(65,49)+A(65,10,65,42)+C(175,105,35,mint)+R(257,65,40,80)+R(360,62,70,10)+R(390,72,10,66)+R(360,138,70,10)+T(175,181,'⌀25')+T(277,181,'20 × 40')+T(395,181,'18 号')+T(283,36,'横截面（mm）'),r"""
三根细长压杆均为两端铰支，$E=200$ GPa。① 圆截面 $d=25$ mm，$l=2$ m。② 矩形截面 $h=2b=40$ mm，$l=1$ m。③ 18 号工字钢，$l=2$ m，$I_{\min}=122$ cm⁴。用欧拉公式计算临界压力。
依次为 $9.46$ kN、$52.64$ kN、$602.05$ kN。
两端铰支 $\mu=1$，$F_{\rm cr}=\pi^2 EI_{\min}/l^2$。|圆截面 $I=\pi d^4/64$，代入得 $9.46$ kN。|矩形 $I_{\min}=hb^3/12$，代入得 $52.64$ kN。|工字钢 $I_{\min}=122\times10^4$ mm⁴，代入得 $602.05$ kN。
矩形与工字钢均取弱轴惯性矩。
""")
add('两端固定工字钢的失稳温度','11.11',[17,49,51,58,62],
    W(45,112,99)+W(308,112,99)+R(45,103,263,18)+T(173,72,'20 °C · 无初应力')+D(45,308,178,'6 m')+R(368,47,70,10)+R(398,57,10,100)+R(368,157,70,10)+T(404,194,'20a'),r"""
20a 工字钢两端固定，在 $20^\circ\mathrm C$ 时安装且不受力。$l=6$ m，材料 Q235 钢，$E=200$ GPa，$\alpha=12.5\times10^{-6}/{}^\circ\mathrm C$。$A=35.578$ cm²，$I_{\min}=158$ cm⁴，$i_{\min}=2.12$ cm。温度升至多少时失稳？
临界温升 $38.96^\circ\mathrm C$，失稳温度 $58.96^\circ\mathrm C$。
热伸长与压力引起的缩短相等，$\alpha l\Delta t=F_Nl/(EA)$，故 $F_N=EA\alpha\Delta t$。|两端固定，$\mu=0.5$，$\lambda=0.5l/i_{\min}=141.5>100$。|令 $F_N=\pi^2EI_{\min}/(\mu l)^2$，得 $\Delta t=\pi^2 I_{\min}/[(\mu l)^2A\alpha]=38.96^\circ\mathrm C$。$t_2=20+38.96=58.96^\circ\mathrm C$。
温升与最终温度相差安装时的初温。
""")
add('斜杆托架的临界载荷和许可载荷','11.4',[1,5,9,49,51,52,61],
    W(62,119,184)+R(62,59,243,8)+L(62,206,224,63,ink,6)+joint(62,63)+joint(62,206)+joint(224,63)+F(305,63,'F')+T(41,61,'C')+T(39,209,'A')+T(237,86,'B')+T(306,88,'D')+D(62,224,37,'600')+D(224,305,37,'300')+T(166,156,'800')+T(363,146,'AB · ⌀40')+T(369,180,'单位 mm'),r"""
托架横梁 CD 铰接于 C，铰接斜杆 AB 的直径 $40$ mm，长 $800$ mm，材料 Q235 钢。$CB=600$ mm，$BD=300$ mm，D 端受向下力 $F$。求托架临界载荷。若 $F=70$ kN、规定稳定安全系数为 $2$，校核安全性。若横梁为 18 号普通热轧工字钢，$W=185$ cm³，$A=30.756$ cm²，$[\sigma]=160$ MPa，按同一安全系数求最大载荷。
托架临界载荷 $118.8$ kN。$F=70$ kN 时 $n=1.70<2$，不安全。最大许可载荷 $59.40$ kN。
$\lambda=4l/d=80$，$F_{\rm cr}=(304-1.12\times80)\pi40^2/4=269.42$ kN（右式按 N 计算后换算）。|对 C 取矩，$0.9F=0.6F_{AB}\sin\theta$，$\sin\theta=\sqrt7/4$，故 $F=\sqrt7 F_{AB}/6$，托架临界载荷 $118.8$ kN。|$F=70$ kN 时，$F_{AB}=158.74$ kN，$n=269.42/158.74=1.70$。|梁按 $M_{\max}/W+N/A\le[\sigma]$，$M_{\max}=0.3F$，$N=9\sqrt7 F/14$，得 $F\le73.58$ kN。压杆稳定要求 $F\le269.42\sqrt7/12=59.40$ kN。
托架的临界外载不同于 AB 杆的临界压力，许可外载受压杆稳定控制。
""")

assert set(t for q in rows for t in q['topicIds'])==set(topic_ids),set(topic_ids)-set(t for q in rows for t in q['topicIds'])
for name,obj in [('selected',list(groups.values())),('selected-drawings',figs)]:
    write(bank/(name+'.json'),json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
print(len(rows),'questions,',len(figs),'figures,',len(topic_ids),'topics')
