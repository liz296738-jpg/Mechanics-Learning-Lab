"""Regenerate the original skill bank from curriculum objectives alone. Python 3.11+."""
from math import pi,sqrt,hypot,isclose
from pathlib import Path
from collections import Counter
from html import escape
from pattern_sections import make as section_figure
from pattern_loads import make as load_figure
import json,random,sys,re

ROOT=Path(__file__).resolve().parents[1]
HERE=ROOT/'src/modules/content/patterns'
INPUT=json.loads((HERE/'blueprint.json').read_text(encoding='utf8'))
FILES={}
def put(path,body):FILES[path]=(body.strip()+'\n').encode('utf8')
def num(x):return f'{x:.5g}' if abs(x)<1e5 else str(round(x))
def label(x,y,text,color='#193b4b',size=19,anchor='middle'):
 return f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" fill="{color}" stroke="none">{escape(str(text))}</text>'
def line(a,b,c,d,arrow=False,color='#204956'):
 marker=' marker-end="url(#arr)"' if arrow else ''
 return f'<path d="M{a} {b}L{c} {d}" stroke="{color}"{marker}/>'
def force(a,b,c,d):return line(a,b,c,d,True,'#e57135')
def beam(x,y,w,h=12):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#bce9df"/>'

def wall(x=80,side=-1):
 return line(x,58,x,154)+''.join(line(x,y,x+side*11,y+9) for y in range(60,151,12))
def hinge(x,y,r=6):
 return f'<circle data-joint="pin" cx="{x}" cy="{y}" r="{r}" fill="white"/>'
def support(x,y,rolling=False):
 # y is the underside of a 12-unit beam. The pin is on its axis.
 base=f'<path fill="#d4f2e9" d="M{x} {y-6}l-16 26h32z"/>'
 if rolling:
  base+=wheel(x-8,y+25,4)+wheel(x+8,y+25,4)
  return '<g data-support="roller">'+base+line(x-22,y+30,x+22,y+30)+hinge(x,y-6)+'</g>'
 base+=line(x-22,y+21,x+22,y+21)+''.join(line(i,y+21,i-6,y+28) for i in range(x-14,x+21,8))
 return '<g data-support="pin">'+base+hinge(x,y-6)+'</g>'
def ceiling_pin(x,y):
 base=f'<path fill="#d4f2e9" d="M{x} {y}l-14 -19h28z"/>'
 base+=line(x-21,y-19,x+21,y-19)+''.join(line(x+i,y-19,x+i+6,y-26) for i in range(-17,17,8))
 return '<g data-support="ceiling-pin">'+base+hinge(x,y,7)+'</g>'
def wheel(x,y,r):
 return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#d5f4ec"/>'
# Arc endpoints are the top and bottom of the same section. Trim the line
# inside the arrowhead so the stroke cannot project beyond the tangent tip.
# Point the tip along the tangent. Mirror the swept base when the sign changes.
def torque_tips(body):
 tips=''
 for sweep,name in enumerate(('ccw','cw')):
  if f'url(#{name})' not in body:continue
  mirror=1 if sweep else -1
  tips+=(f'<marker id="{name}" markerUnits="userSpaceOnUse" viewBox="-16 -10 16 20" '
         'refX="0" refY="0" markerWidth="16" markerHeight="20" orient="auto">'
         f'<path fill="#e57135" transform="scale(1 {mirror})" '
         'd="M-14 -2.7Q-6.5 -2.6 0 0Q-6.5 2.6 -10 7.5Z"/></marker>')
 return tips
def torque(x,sign,cy=102):
 sweep=int(sign>0)
 name='cw' if sweep else 'ccw'
 dy=32 if sweep else -32
 return (f'<path d="M{x} {cy-dy}A32 32 0 0 {sweep} {x} {cy+dy}" '
         f'stroke="#e57135" pathLength="100" stroke-dasharray="95 6" marker-end="url(#{name})"/>')
def simple(a=280,dist=False,tag='P',overhang=0):
 # An external roller must not be drawn as an internal hinge in a continuous beam.
 roller=support(480,120 if overhang else 107,True)
 z=beam(80,95,400+overhang)+support(80,107)+roller+label(80,161,'U')+label(480,174 if overhang else 161,'V')
 if dist:
  z+=line(80,51,480,51,False,'#e57135')+''.join(force(i,51,i,91) for i in range(80,481,40))+label(280,34,tag)
 else:z+=force(a,39,a,91)+label(a,30,tag)
 return z
def cant(dist=False):
 return wall()+beam(80,95,385)+(force(465,37,465,90)+label(465,28,'P') if not dist else line(80,51,465,51,False,'#e57135')+''.join(force(i,51,i,90) for i in range(80,466,35))+label(275,33,'q'))+label(270,145,'c')
def axial(length=True):
 return wall()+beam(80,90,365,26)+force(445,103,524,103)+label(493,79,'P')+(label(252,150,'c') if length else '')+label(262,73,'S')
def shaft(tension=False,length=True):
 end,cy,r=434,102,13
 z=wall()+beam(80,cy-r,end-80,2*r)+wheel(end,cy,r)+torque(end,1,cy)
 z+=label(end+33,146,'T')+(label(257,151,'c') if length else '')+label(257,72,'d')
 if tension:z+=force(end+42,cy,536,cy)+label(506,79,'P')
 return z
def drive(dimensions):
 z=beam(119,89,322,26)+beam(101,55,18,94)+beam(441,55,18,94)
 z+=torque(133,1)+torque(400,-1)+label(144,51,'T')+label(414,51,'T')
 z+=label(109,179,'输入')+label(450,179,'输出')+label(280,41,'转速 n')
 if dimensions:z+=label(280,151,'c')+label(280,78,'d')
 return '<g data-model="rotating">'+z+'</g>'
def sec():
 return beam(242,27,76,152)+line(163,103,397,103)+line(280,13,280,188)+label(280,205,'b')+label(218,81,'h')+label(414,109,'z')+label(300,20,'y')
def column(mu):
 z=beam(122,96,313)
 z+=support(122,108)+support(435,108,True) if mu==1 else wall(122)
 return z+force(523,102,442,102)+label(489,78,'P')+label(278,149,'c')+label(276,54,'两端铰支' if mu==1 else '左端固定 · 右端自由')
def ecc(b,e):
 # Keep the rectangle and its eccentricity on the same scale.
 x=round(280+78*e/b,3)
 z=beam(241,24,78,156)+line(280,13,280,185)+wheel(x,102,5)+line(x-3,99,x+3,105)+line(x+3,99,x-3,105)
 z+=line(x+4,97,352,53)+label(369,57,'P')+line(x,108,x,150)+line(280,137,x,137)+line(x,137,352,161)+label(366,167,'e')
 return z+label(280,205,'b')+label(219,108,'h')
def svg(body,height):
 axis_tip=('<marker id="axis-tip" markerUnits="userSpaceOnUse" viewBox="0 0 12 10" '
           'refX="12" refY="5" markerWidth="12" markerHeight="10" orient="auto">'
           '<path fill="#274b59" stroke="none" d="M0 0L12 5L0 10L2.5 5Z"/></marker>'
           if 'url(#axis-tip)' in body else '')
 return f'<svg xmlns="http://www.w3.org/2000/svg" width="560" height="{height}" viewBox="0 0 560 {height}"><defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path fill="#e57135" d="M0 0L10 5L0 10z"/></marker>'+torque_tips(body)+axis_tip+'</defs><g fill="none" stroke="#204956" stroke-width="2.6" stroke-linejoin="round" font-family="Arial,Microsoft YaHei,sans-serif">'+body+'</g></svg>'
def diagram(body,alt,solution=False,height=210):
 key=uid+('-solution' if solution else '')
 drawings[key]={'alt':alt+'（示意图，尺寸以题干为准）','width':560,'height':height}
 put(ROOT/'public/mechanics'/(key+'.svg'),svg(body,height))

def plot_axes(symbol,unit,start,end,zero,top):
 # The ordinate passes through the left section. Keep its title outside the
 # drawing; the space to its right is reserved for the first magnitude.
 style='stroke="#274b59" stroke-width="1.8" marker-end="url(#axis-tip)"'
 # Reserve the left margin for the longest label even with a fallback font.
 fit=' textLength="64" lengthAdjust="spacingAndGlyphs"' if symbol=='M' else ''
 return (f'<path class="axis" {style} d="M{start-7} {zero}H{end+32}"/>'
         f'<path class="vertical-axis" {style} d="M{start} {round(zero+6,3)}V{top}"/>'
         '<g font-family="Cambria,Times New Roman,serif" stroke="none" fill="#193b4b">'
         f'<text class="axis-position" x="{end+47}" y="{round(zero+6,3)}" font-style="italic" '
         'text-anchor="middle" font-size="23">x</text>'
         f'<text class="axis-quantity" x="{start-10}" y="{top+13}" text-anchor="end" font-size="16"{fit}>'
         f'<tspan font-size="19" font-style="italic">{symbol}</tspan> ({unit})</text></g>')

def plot_lines(start,end,zero,ordinate,profile,cut=None):
 # Use the actual ordinate, not a rectangular or diagonal fill. The two
 # boundaries of each strip are the zero axis and the analytical diagram.
 marks=[]
 for x in range(start+10,end,10):
  if cut is not None and abs(x-cut)<3:continue
  y=round(ordinate(x),3)
  if abs(zero-y)>=1:marks.append(f'M{x} {zero}V{y}')
 return (f'<path class="ordinates" stroke="#35978b" stroke-width="1.1" d="{"".join(marks)}"/>'
         f'<path class="profile" stroke="#076e64" stroke-width="2.6" d="{profile}"/>')

def plot_sign(x,zero,y):
 # Round symbols stay inside the plotted region even for short ordinates.
 sign="+" if y<zero else "-"
 x,cy=round(x,3),round((zero+y)/2,3)
 r=round(min(12,abs(zero-y)/2-1.75),3)
 assert r>=5, "Increase plot height to fit the sign"
 arm=round(r*.53,3)
 glyph=f'M{round(x-arm,3)} {cy}H{round(x+arm,3)}'
 if sign=="+":glyph+=f'M{x} {round(cy-arm,3)}V{round(cy+arm,3)}'
 return (f'<g data-sign="{sign}" stroke="#105850" stroke-width="{1.6 if r<8 else 2}">'
         f'<circle cx="{x}" cy="{cy}" r="{r}" fill="#ffffff"/>'
         f'<path stroke-linecap="round" d="{glyph}"/></g>')

def chart(v1,v2,txt,cut,unit):
 zero=105
 scale=72/max(abs(v1),abs(v2))
 y1,y2=(round(zero-scale*v,3) for v in (v1,v2))
 profile=f'M80 {zero}V{y1}H{cut}V{y2}H460V{zero}'
 z=plot_axes(txt,unit,80,460,zero,6)
 z+=plot_lines(80,460,zero,lambda x:y1 if x<cut else y2,profile,cut)
 if v1*v2>0:
  near=y1 if abs(v1)<abs(v2) else y2
  z+=f'<path d="M{cut} {zero}V{near}" stroke="#35978b" stroke-width="1.1"/>'
 for x,y,v in [((80+cut)/2,y1,v1),((cut+460)/2,y2,v2)]:
  if v:z+=plot_sign(x,zero,y)
  z+=label(x,round(y+(-9 if v>=0 else 23),3),num(abs(v)),size=20)
 return f'<g data-plot="{txt}" data-cut="{cut}">'+z+'</g>'

def vm_diagram(a,b,m,x,dist=False):
 # Share the beam abscissas (80..480). Shift the shear baseline so the
 # difference a+b always spans 150 units, without distorting the ratio a:b.
 x=round(x,3)
 zero=round(26+150*a/(a+b),3)
 if dist:
  def shear(u):return 26+150*(u-80)/400
  def moment(u):return 276-68*(1-((u-280)/200)**2)
  v_path='L480 176'
  m_path='M80 276Q280 140 480 276'
  centers=(140,420)
 else:
  def shear(u):return 26 if u<x else 176
  def moment(u):return 276-68*((u-80)/(x-80) if u<x else (480-u)/(480-x))
  v_path=f'H{x}V176H480'
  m_path=f'M80 276L{x} 208L480 276'
  centers=((80+x)/2,(x+480)/2)
 v_path=f'M80 {zero}V26{v_path}V{zero}'
 v=plot_axes('V','kN',80,480,zero,6)
 v+=plot_lines(80,480,zero,shear,v_path,None if dist else x)
 v+=label(91,19,num(abs(a)),anchor='start')+label(480,198,num(abs(b)),size=19)
 v+=''.join(plot_sign(u,zero,shear(u)) for u in centers)
 bend=plot_axes('M','kN·m',80,480,276,189)
 bend+=plot_lines(80,480,276,moment,m_path)
 bend+=label(x,199,num(abs(m)),size=19)
 bend+=label(80,296,'U',size=16)+label(480,296,'V',size=16)
 return f'<g data-plot="V">{v}</g><g data-plot="M">{bend}</g>'
def pick(*values):return values[(n-1)%len(values)]
def supplementary(title):
 if uid in drawings:return
 if title in ('斜拉力的水平投影','合力的两个正交分量'):
  y=157-120*(4+n)/(6+2*n)
  base=line(135,157,443,157)+line(135,157,135,28)+label(456,165,'x')+label(118,29,'y')
  if title=='斜拉力的水平投影':
   base+=force(135,157,375,2*y-157)+line(375,2*y-157,375,157)+label(398,48,'F')
  else:
   base+=force(135,157,375,157)+force(135,157,135,48)+label(381,186,'Fₓ')+label(174,55,'Fᵧ')
  diagram(base,'受力方向和正交坐标轴')
 if title=='力矩的垂直分量':
  diagram(beam(95,129,240,14)+wheel(95,136,12)+force(335,136,473,56)+line(335,136,499,136)+label(441,125,'30°')+label(235,174,'c')+label(488,48,'F'),'扳手转轴与斜向作用力')
 if title=='逆向求力偶臂':
  diagram(force(174,60,386,60)+force(386,150,174,150)+line(277,60,277,150)+label(300,112,'s')+label(417,68,'F')+label(148,160,'F'),'反向平行力作用线相距 s')
 if title in ('应力圆的半径','最大面内主应力','主应力与失效准则','广义胡克定律'):
  z=beam(228,54,104,104)+force(228,106,142,106)+force(332,106,418,106)+label(459,112,'拉')+label(372,32,'压')
  if title=='主应力与失效准则':
   z+=label(448,161,'面外为零',size=16)
  z+=force(280,5,280,33)+force(280,207,280,179) if title in ('应力圆的半径','最大面内主应力') else force(280,10,280,51)+force(280,202,280,161)
  if title in ('应力圆的半径','最大面内主应力'):
   z+=force(346,149,346,64)+force(214,64,214,149)+force(238,42,318,42)+force(318,170,238,170)
   z+=label(448,155,'x 向右 · y 向上',size=15)
  diagram(z,'微元沿水平受拉、竖直受压，箭头按相应应力状态标注')
 if title in ('斜截面应力变换','不同半径处的切应力','扭转与弯曲的截面惯性矩'):
  if title=='斜截面应力变换':
   z=beam(116,53,332,108)+force(116,107,37,107)+force(448,107,527,107)+line(249,53,311,161)+line(280,107,405,35)+line(280,107,418,107)+label(411,27,'n')+label(370,90,'30°')
  else:
   z=wheel(280,105,83)+line(146,105,420,105)+line(280,7,280,200)+label(432,111,'z')+label(300,22,'y')
   if title=='不同半径处的切应力':z+=wheel(307.6667,105,4)+wheel(363,105,4)+label(312,90,'s/3')+label(381,90,'s')
  diagram(z,title)
 if title=='传动功率与扭矩':
  diagram(drive(False),'传动轴在输入与输出之间传递扭矩')

def workout():
 # SI data are converted to matching dimensions before use.
 if t=='力系简化与平衡':
  if 9 in p or 6 in p:
   a,b=6+2*n,4+n
   if n%2:
    return ('合力的两个正交分量',f'检测台受沿正横轴和正纵轴的两个共点力，大小依次为 {a} N 和 {b} N。求合力大小。',hypot(a,b),'N',r'两力互相垂直，向量首尾相接构成直角三角形。',f'#R=√({a}^2+{b}^2)#。','分量须作矢量合成。')
   return ('斜拉力的水平投影',f'吊车牵索沿右上方，方向向量为 #({a},{b})#，索力 {a*10} N。求其水平分量。',10*a*a/hypot(a,b),'N','先由方向向量求单位向量。',f'#F_x={10*a}×{a}/√({a}^2+{b}^2)#。','方向向量要先单位化。')
  if 11 in p or 12 in p:
   a,b=4+n,3+2*n
   c=1+n%3;s=c+4
   if n%2:
    return ('平行力的等效作用线',f'在水平导轨上，两竖直向下的力 #P={a}# kN、#Q={b}# kN 分别作用于距左端 O 为 #c={c}# m、#s={s}# m 的位置。求合力作用线到 O 的距离。',(a*c+b*s)/(a+b),'m',f'合力向下，大小为 #{a}+{b}={a+b}# kN。',f'对 O 保持力矩不变，#x=({a}×{c}+{b}×{s})/{a+b}#。','合力线应落在两力之间。')
   return ('移至基准点的附加力偶',f'水平导轨上，O 右侧两力 #P={a}# kN、#Q={b}# kN 竖直向下，距 O 分别为 #c={c}# m、#s={s}# m。把两力同时移到 O，求需附加的顺时针力偶矩大小。',a*c+b*s,'kN·m','两力均使导轨绕 O 顺时针转动。取顺时针为正。',f'#M_O=Pc+Qs={a}×{c}+{b}×{s}#。','力平移时应补上原力对新作用点的矩。')
  c=0.3+0.05*n;f=18+2*n
  if n%3==0:
   return ('逆向求力偶臂',f'扳手上两个平行反向的 {f} N 力要产生 {num(f*c)} N·m 的纯力偶，求两条作用线的垂直距离。',c,'m','纯力偶的合力为零，矩与参考点无关。',f'#s=M/F={num(f*c)}/{f}#。','力偶臂取两条作用线的法向距离。')
  if n%3==1:
   return ('合力偶的方向与大小',f'一个夹具同时承受逆时针力偶 {f+14} N·m、顺时针力偶 {f//2} N·m。规定逆时针为正，求合力偶矩。',f+14-f//2,'N·m','平面力偶先按转向确定符号。',f'#M={f+14}-{f//2}=+{f+14-f//2}# N·m，正号表示逆时针。','力偶矩可以直接代数相加。')
  return ('力矩的垂直分量',f'一根长 #c={num(c)}# m 的直柄扳手在端部受到 {f} N 的力，力与柄成 30°。求力对另一端的矩的绝对值。',c*f/2,'N·m','沿杆方向的分力通过矩心，力矩为零。',f'#|M|=Fc sin 30°={f}×{num(c)}×0.5#。','柄长与垂直力臂不同。')
 if t in ('轴力图','扭矩图'):
  axial_mode=t=='轴力图'
  a,b=6+n,(-1 if n%3 else 1)*(2*n+13)
  if n%2==0:a=-a
  v,w=a+b,b
  what,unit,sign=('轴力','kN','沿杆向右') if axial_mode else ('扭矩','N·m','沿轴向右（#+x#）的右手螺旋方向（从右端向左看为逆时针）')
  c,s=n%3+1,2+n%4
  cut=round(80+380*c/(c+s),3)
  if axial_mode:
   img=wall()+beam(80,93,380,18)
   for x,m in [(cut,a),(460,b)]:
    span=min(58,(cut-80)*0.74,(460-cut)*0.43)
    img+=force(x,102,x+span*(1 if m>0 else -1),102)+label(x,45,f'{m:+d}')
   img+=line(cut,85,cut,119)+label((80+cut)/2,160,'c')+label((cut+460)/2,160,'s')+label(65,42,unit,size=16)
   diagram(f'<g data-cut="{cut}">'+img+'</g>','两段构件左端固支，分界及末端荷载带正负号')
  diagram(chart(v,w,'N' if axial_mode else 'T',cut,unit),f'{what}图，左段 {v:+d} {unit}，右段 {w:+d} {unit}，位置与题图对应',True)
  return ('截面法与分段'+what,f'水平直杆左端固定，两段长 #c={c}# m、#s={s}# m。分界和右端各有一个集中'+('轴向力' if axial_mode else '外扭矩')+f'，以{sign}为正，依次为 {a:+d}、{b:+d} {unit}，无其他载荷。'+('取拉力为正。' if axial_mode else '截面扭矩取截面右侧外扭矩的代数和。')+f'画{what}图，正值画在上方。',f'左段 {v:+d} {unit}，右段 {w:+d} {unit}。','',f'截开右段，取右侧为研究对象，只有末端载荷，内力为 #{b}# {unit}。',f'在左段截开，右侧载荷之和为 #({a})+({b})={v}# {unit}。两段内力均为常量，在距固定端 {c} m 处跳变。固定端的'+('轴向反力' if axial_mode else '反扭矩')+f'为 #{-v:+d}# {unit}。','固定端反力或反力偶应与所有外载的合量反向。')
 if t=='剪弯图':
  L=4+2*n; P=5+2*n; c=1+n%3;s=L-c
  if n%2:
   diagram(simple(80+400*c/L)+label(80+200*c/L,193,'c')+label(280+200*c/L,193,'s')+line(80+400*c/L,121,80+400*c/L,174),'简支梁在距左支座 c 处受向下集中力')
   a=P*s/L;b=P*c/L;m=a*c
   diagram(vm_diagram(a,b,m,80+400*c/L),'剪力左正右负，在集中力处跳变。弯矩为正，在力作用处达到峰值',True,height=300)
   note='图中标注近似值，计算使用未舍入的支反力。' if not all(isclose(float(num(j)),j,rel_tol=1e-13) for j in (a,b,m)) else ''
   return ('单载荷下的内力图',f'简支梁 UV 受向下集中力 #P={P}# kN。力到 U、V 的距离分别为 #c={c}# m、#s={s}# m。作剪力和弯矩图，标注最大弯矩。左段右切面剪力向下为正，下缘受拉弯矩为正。',f'剪力由 {num(a)} 跳至 −{num(b)} kN，弯矩峰值 {num(m)} kN·m。','',f'对 V、U 分别取矩，向上反力为 #R_U={P}×{s}/{L}#，#R_V={P}×{c}/{L}#，单位为 kN。',f'左段 #V=R_U#，右段 #V=-R_V#。弯矩从零线性增至 #M=R_U c#，再线性减至零。'+note,'集中力使剪力跳变，弯矩连续。')
  diagram(simple(dist=True,tag='q')+label(280,160,'c'),'全跨向下均布载荷的简支梁')
  diagram(vm_diagram(P*L/2,P*L/2,P*L**2/8,280,True),'剪力沿跨度线性递减，跨中过零。正弯矩为抛物线，峰值在跨中',True,height=300)
  return ('从载荷到内力图',f'简支梁 UV 跨长 #c={L}# m，全跨承受 #q={P}# kN/m 的竖直向下均布载荷。取左段右切面剪力向下和下缘受拉弯矩为正，画出内力图并标注峰值。',f'两端内侧剪力为 ±{P*L/2:g} kN，跨中最大弯矩 {P*L**2/8:g} kN·m。','',f'反力均为 #qc/2#，从左端起 #V(x)={P*L/2:g}-{P}x#。',f'由 #M(0)=0# 积分得 #M={P*L/2:g}x-{P/2}x^2#。在 #x={L/2:g}# m 处剪力为零，#M=qc^2/8#。','均布段的弯矩图为抛物线。')
 if t=='圆轴扭转':
  d=24+2*n;G=80000;T=100+13*n;c=600+40*n
  J=pi*d**4/32;W=2*J/d
  if k=='证明':
   return ('不同半径处的切应力','均质实心圆轴在线弹性范围内承受非零纯扭矩。由截面转动协调和扭矩平衡证明，半径为 #s# 的外缘处切应力是距轴线 #s/3# 处的三倍。','两点切应力的绝对值之比为 #3:1#。','','设截面转角为 #θ(x)#，单位长度扭转角为 #θ′=dθ/dx#。相距 #dx# 的两截面相对转过 #dθ#，距轴线 #ρ# 处的相对切向位移为 #ρ dθ#。小变形下 #γ=ρ dθ/dx=ρθ′#，剪切胡克定律给出 #τ=Gγ=Gρθ′#。相同截面上的 #Gθ′# 与半径无关。',
    r'取面积元 #dA#，切向力 #τ dA# 对轴线的力臂为 #ρ#。令极惯性矩 #I_p=\int_A ρ^2\,dA#。由力矩平衡，#T=\int_A τρ\,dA#，代入得 #T=Gθ′\int_A ρ^2\,dA=Gθ′I_p#。消去 #Gθ′#，有 #τ(ρ)=Tρ/I_p#。因 #T\ne 0#，外缘与内点之比为 #|\tau(s)|/|\tau(s/3)|=s/(s/3)=3#。','此结论依赖均质、圆截面和线弹性假设。')
  if set(p)=={25,39,57}:
   return ('扭转与弯曲的截面惯性矩',f'实心圆轴既做弯曲试验又做扭转试验。弯曲曲率由 #M/(EI_z)# 求出，测得形心直径惯性矩 #I_z={n*1250}# mm⁴。求扭转公式中的极惯性矩。',n*2500,'mm⁴','同一圆截面的两条正交形心轴惯性矩相等。','#J=I_y+I_z=2I_z#。','轴线必须过圆心。')
  if 24 in p:
   speed=200+20*n;power=3+n
   base=f'稳定转动的传动轴传递功率 {power} kW，转速 {speed} r/min，不计损耗。'
   torqueN=30000*power/(pi*speed)
   if 27 in p:
    diagram(drive(True),'匀速转动的轴段两端承受等值反向扭矩')
    return ('由功率求扭转角',base+f'实心段长 #c={c}# mm，直径 #d={d}# mm，#G=80# GPa。求两端相对转角大小（度）。',torqueN*1000*c/(G*J)*180/pi,'°',f'角速度 #ω=2π×{speed}/60# rad/s。由 #P=Tω#，得 #T={power*1000}/ω={30000*power}/({speed}π)# N·m。',
     f'取 #G=80000# MPa，#I_p=π×{d}^4/32# mm⁴。扭矩换成 N·mm 后，#φ=1000T×{c}/(80000I_p)# rad，再乘 #180/π# 换成度。','转角公式的直接结果是弧度。')
   return ('传动功率与扭矩',base+'求轴内扭矩的大小。',torqueN,'N·m',f'角速度 #ω=2π×{speed}/60# rad/s。',f'由 #P=Tω# 得 #T={1000*power}/ω#。','千瓦换算成瓦。')
  if 28 in p:
   x=round(80+390*c/(c+800),3)
   diagram(wall()+beam(80,92,390,20)+wall(470,1)+torque(x,1)+label(x,49,'T')+label((80+x)/2,155,'c')+label((x+470)/2,155,'s'),'两端固支圆轴，中间截面受扭矩')
   return ('两端固定轴的扭矩分配',f'均质等直圆轴两端固定。距左端 #c={c}# mm、距右端 #s=800# mm 处施加 {T} N·m 的扭矩。求左端约束反扭矩大小。',T*800/(800+c),'N·m','以外扭矩为正，两端反扭矩均与其反向。令 #T_L,T_R# 表示其大小，两者之和等于外扭矩大小。',f'由两段相对扭角等值反向，#T_L×{c}=T_R×800#，联立求解。','短段的扭转刚度更大。')
  if 44 in p:
   tau=20+2*n
   return ('扭转表面的斜向应变',f'圆轴外表面为纯剪切，切应力大小 {tau} MPa，#G=80# GPa。展开表面，取水平向右为母线正向，切应力的正方向见图。求与母线成 45° 的拉伸主方向的线应变（微应变）。',tau/(2*G)*1e6,'με','右面切应力向上，上面切应力向右，母线逆时针转 45° 为主拉方向。由剪切胡克定律，#γ=τ/G#。',f'两主线应变为 #±γ/2#。取 #G=80000# MPa，#ε_1={tau}/(2×80000)#，乘 #10^6# 换成微应变。','工程切应变应除以二。')
  if 26 in p or 27 in p:diagram(shaft(length=27 in p),'实心圆轴承受扭矩，轴径为 d')
  if 26 in p:
   allow=36+2*n
   if 27 in p:
    lim=1.2+n/10
    v1=allow*W/1000;v2=lim*pi/180*G*J/c/1000
    return ('强度和转角双重限制',f'实心圆轴直径 #d={d}# mm，长 #c={c}# mm，#G=80# GPa，许用切应力 {allow} MPa，许用总转角 {lim:g}°。求许可扭矩。',min(v1,v2),'N·m',f'#I_p=π×{d}^4/32# mm⁴，#W_p=2I_p/{d}# mm³。强度限值 #T_1=[τ]W_p={allow}W_p# N·mm。',
     f'取 #G=80000# MPa，许用总转角为 #{lim:g}π/180# rad。刚度限值 #T_2=({lim:g}π/180)×80000I_p/{c}# N·mm。比较未舍入的两个限值，取较小的 #T_{1 if v1<v2 else 2}#，再除以 1000 换成 N·m。','总转角与单位长度扭角的量纲不同。')
   return ('圆轴的强度储备',f'实心圆轴直径 #d={d}# mm，许用切应力 {allow} MPa。按扭转强度求允许传递的最大扭矩。',allow*W/1000,'N·m',f'抗扭截面系数 #W_p=π×{d}^3/16# mm³。',f'#T=[τ]W_p#，用 {allow} MPa 代入，再除以 1000 换成 N·m。','圆轴抗扭截面系数与抗弯截面系数不同。')
  if 27 in p:
   return ('轴段扭转变形',f'实心圆轴 #d={d}# mm、#c={c}# mm，受恒扭矩 #T={T}# N·m，#G=80# GPa。求两端相对扭转角的绝对值（毫弧度）。',T*1e6*c/(G*J),'mrad',f'极惯性矩 #I_p=πd^4/32=π×{d}^4/32# mm⁴。取 #T={1000*T}# N·mm、#G=80000# MPa。',
    f'#φ=Tc/(GI_p)#，即 #φ={1000*T}×{c}/(80000I_p)# rad。保留含 #π# 的表达式，最后乘 1000 换成 mrad。','扭矩和长度要用同一单位制。')
  f=pick(0.25,0.5,0.75,1)
  return ('圆轴内的切应力梯度',f'直径 #d={d}# mm 的实心圆轴受扭矩 #T={T}# N·m，在线弹性范围内，求距圆心为半径的 {f:g} 倍处的切应力大小。',T*1000*f/W,'MPa',f'由 #J=πd^4/32# 求外缘切应力 #τ_m=16×{1000*T}/(π×{d}^3)#。',f'切应力与到圆心的距离成正比。#ρ={f:g}R#，故 #τ={f:g}τ_m#，单位为 MPa。','半径应从圆心开始量取。')
 if t=='压杆稳定':
  mu=pick(1,2);L=1700+65*n;E=200000;I=12000+1250*n;sf=2+0.25*(n%3)
  diagram(column(mu),'两端铰支压杆' if mu==1 else '一端固支一端自由的压杆')
  b='两端铰支' if mu==1 else '一端固定另一端自由'
  fcr=pi*pi*E*I/(mu*L)**2/1000
  if 54 in p and n%2:
   r=10+n%5;lm=mu*L/r
   return ('临界应力与适用区间',f'{b}的理想直压杆，杆长 #c={L}# mm，最小惯性半径 {r} mm。已知 #E=200# GPa，比例极限 200 MPa。先判断能否使用欧拉公式，再求临界应力。',pi*pi*E/lm**2,'MPa',f'长度系数为 {mu}，柔度 #λ={mu}×{L}/{r}#。取 #E=200000# MPa，分界柔度 #λ_p=π√(200000/200)#。',
    f'因 #λ>λ_p#，可按弹性屈曲计算。#σ_{{cr}}=π^2 E/λ^2=π^2×200000×({r}/({mu}×{L}))^2# MPa。','先校核适用性，再代入欧拉公式。')
  if k!='计算' and 53 in p and n%3:
   return ('屈曲方向与柔度',f'理想直杆{b}，杆长 #c={L}# mm，两个主平面端部约束相同，主惯性半径分别为 {n+5} 和 {n+12} mm，求控制柔度。',mu*L/(n+5),'',f'两方向计算长度均为 #{mu}×{L}# mm。',f'取较小主惯性半径，#λ={mu}×{L}/{n+5}#。','两平面约束相同时，惯性半径较小者控制。')
  safe=55 in p or k=='计算'
  return ('稳定许可压力' if safe else '弹性屈曲临界力',f'{b}的理想细长压杆满足欧拉公式条件，#c={L}# mm，#E=200# GPa，最小形心主惯性矩 {I} mm⁴。'+(f'稳定安全系数为 {sf:g}，只按稳定求许可轴向压力。' if safe else '求第一阶临界力。'),fcr/(sf if safe else 1),'kN',f'计算长度 #c_0={mu}×{L}# mm。满足弹性屈曲条件，取弱轴惯性矩及 #E=200000# MPa。',
    f'#P_{{cr}}=π^2 EI/c_0^2=π^2×200000×{I}/c_0^2# N。'+(f'许可压力为 #P_{{cr}}/(1000×{sf:g})# kN。' if safe else '将 N 除以 1000 换成 kN。'),'临界力与计算长度的平方成反比。')
 if t in ('组合结构','刚杆位移'):
  c=2+n%3;s=c+2+n%4;P=10+2*n;disp=t=='刚杆位移'
  if disp:
   a=200+30*n;h=600+50*n
   stretch=1000*P*c*h/(s*200000*a)
   approx='≈' if float(f'{stretch:.10g}')!=stretch else '='
   return ('吊杆伸长与刚杆转动',f'水平刚杆绕左铰 O 微转。距 O 为 #s={s}# m 的右端由长 #H={h}# mm、面积 {a} mm²、#E=200# GPa 的竖直拉杆吊住，拉杆上端与固定支座铰接，下端与刚杆铰接。在距 O 为 #c={c}# m 处施加向下力 {P} kN。忽略自重，求加载点的下降量。',stretch*c/s,'mm',f'吊杆为二力杆，竖直向上拉刚杆。对 O 取矩得 #Ns=Pc#。轴力 #N={P}×{c}/{s}# kN，乘 1000 得 #{1000*P}×{c}/{s}# N。取 #E=200# GPa #=200000# MPa #=200000# N/mm²，#A={a}# mm²。',
    f'吊杆伸长 #ΔL=NH/(EA)#，代入得 #ΔL=({1000*P}×{c}×{h})/({s}×200000×{a}){approx}{stretch:.10g}# mm。以下计算使用未舍入数值。上端固定，刚杆右端下移量 #δ_R=ΔL#。刚杆绕 O 微转，加载点下移量 #δ_P=δ_R c/s=ΔL×{c}/{s}#。','吊杆伸长只等于刚杆右端位移。')
  if 13 in p and n%3==0:
   return ('内铰传力与隔离体',f'水平轻杆左端 O 铰支，右端距 O 为 #s={s}# m，与一根竖直轻杆的下端铰接。竖直轻杆上端铰接在固定点 K。在距 O 为 #c={c}# m 处加向下力 {P} kN。求 O 对水平杆的竖直反力大小。',P*(1-c/s),'kN','竖直轻杆是二力杆。隔离水平杆，对 O 取矩。',f'右端拉力 #N={P}×{c}/{s}# kN，由竖直平衡得 #R_O={P}-N# kN，方向向上。','两杆在连接铰处的作用力等大反向。')
  angle=pick(30,45,60);sn={30:.5,45:sqrt(2)/2,60:sqrt(3)/2}[angle]
  return ('隔离横杆求斜索拉力',f'水平轻杆左端在 O 铰接，距 O 为 #s={s}# m 的右端用一根向左上方的索连接至 K，索与水平夹角 {angle}°。在距 O 为 #c={c}# m 处加竖直向下的 {P} kN 载荷。求索力。',P*c/s/sn,'kN','索沿自身方向受拉。对 O 取矩，索力的水平分量不产生力矩。',f'#Ts sin {angle}°=Pc#，故 #T={P}×{c}/({s}× sin {angle}°)# kN。','支座处取矩可以消去两个反力分量。')
 if t in ('约束与二力杆','约束反力'):
  a=pick(30,45);wt=70+n*14
  cosine={30:sqrt(3)/2,45:sqrt(2)/2}[a]
  rise=140*({30:1/sqrt(3),45:1}[a])
  cy=174-rise/2-14/cosine
  diagram(line(170,174,310,174-rise)+line(170,174,414,174)+wheel(240,cy,14)+force(142,cy,223,cy)+force(240,cy,240,cy+(42 if a==30 else 63))+label(264,cy+(43 if a==30 else 60),'G')+label(282,201,str(a)+'°')+label(160,cy-16,'P'),'光滑斜面上滑块的水平推力和重力均通过质心')
  return ('光滑接触的法向约束',f'光滑斜面向右上方倾斜 {a}°。视为质点的滑块重 {wt} N，受到水平向右推力后保持静止。求斜面的法向支持力大小。',wt/({30:sqrt(3)/2,45:sqrt(2)/2}[a]),'N','法向力指向左上方，水平推力没有竖直分量。',f'竖直平衡给出 #R cos {a}°={wt}# N，得 #R={wt}/\\cos {a}°# N，方向垂直斜面向外。','此处还有水平推力，不可直接套用重力的法向分量。')
 if t=='梁变形':
  c=1+0.1*n;ei=950+65*n;f=2+n
  if 42 in p:
   diagram(cant(True)+support(465,107,True),'悬臂自由端加竖向支座，全跨受均布载荷')
   return ('多余支反力的位移协调',f'左端固支、右端简支的等截面梁，跨度 #c={c:g}# m，全跨受向下均布载荷 #q={f}# kN/m。忽略剪切变形，求右端竖向反力大小。',3*f*c/8,'kN','释放右端支座，分别计算均布载荷和向上反力引起的端点挠度。','右端总挠度为零，#qc^4/(8EI)=Rc^3/(3EI)#，所以 #R=3qc/8#。','右端转角不受限制。')
  if 41 in p:
   s=0.15+0.05*(n%4)
   diagram(f'<g transform="translate(-26 0)">{simple(overhang=400*s/c)+label(480+200*s/c,82,"s")+label(280,160,"c")}</g>','简支段跨中受力，梁在右支座处连续，外伸段无载')
   return ('无载外伸段的位移',f'简支段跨度 #c={c:g}# m，跨中向下力 #P={f}# kN，右端越过支座继续延伸 #s={s:g}# m，延伸段无载。#EI={ei}# kN·m²。求小变形时伸出端的竖向位移绝对值。',f*c*c*s/(16*ei)*1000,'mm','延伸段弯矩为零，曲线保持直线。右支座的转角大小为 #Pc^2/(16EI)#。',f'端点竖向位移绝对值等于转角大小乘外伸长，#δ=1000×{s:g}×{f}×{c:g}^2/(16×{ei})# mm。','无曲率不代表无转角。')
  dist=n%2==0
  diagram(cant(dist),'悬臂梁受全长均布载荷' if dist else '悬臂梁受自由端集中力')
  theta=n%4<2
  sym='q' if dist else 'P'
  expr=('qc^3/(6EI)' if dist else 'Pc^2/(2EI)') if theta else ('qc^4/(8EI)' if dist else 'Pc^3/(3EI)')
  value=(f*c**3/6 if dist else f*c*c/2) if theta else (f*c**4/8 if dist else f*c**3/3)
  numeric=('{}×{}^3/(6×{})' if dist else '{}×{}^2/(2×{})') if theta else ('{}×{}^4/(8×{})' if dist else '{}×{}^3/(3×{})')
  sub=('代入得 #'+numeric.format(f,f'{c:g}',ei)+'# '+('rad' if theta else 'm')+'，') if k=='计算' else ''
  return ('挠曲线与边界条件',f'等截面悬臂梁长 #c={c:g}# m，#EI={ei}# kN·m²。'+(f'全长均布向下载荷 #q={f}# kN/m。' if dist else f'自由端向下力 #P={f}# kN。')+'按小挠度理论求自由端'+('转角大小。' if theta else '挠度大小。'),value/ei*1000,'mrad' if theta else 'mm','从固定端起取横坐标 x，截面弯矩绝对值为 '+('#q(c-x)^2/2#。' if dist else '#P(c-x)#。')+'固定端转角、挠度均为零。','将 #|M|/(EI)# '+('沿梁长积分一次' if theta else '乘以 #(c-x)# 后沿梁长积分')+f'，得 #{expr}#，{sub}再乘 1000 换算。','积分时要用固定端边界条件。')
 if t in ('弯曲强度','弯曲应力','截面几何','剪力与弯矩'):
  b=45+5*n;h=2*b;L=3+n%5;P=5+2*n
  if t=='弯曲强度':b=100+5*n;h=2*b
  if t=='剪力与弯矩':
   diagram(simple(dist=True,tag='q')+label(280,156,'c'),'简支梁受均布载荷')
   return ('剪力图的斜率和面积',f'简支梁跨度 #c={L}# m，全跨向下均布载荷 #q={P}# kN/m。正弯矩使下缘受拉，左截段右切面剪力向下为正。求从左支座到跨中的弯矩增量。',P*L*L/8,'kN·m','剪力自左端 #qc/2# 线性减小至跨中的零。','由弯矩增量等于剪力图有向面积，#ΔM=(qc/2)(c/2)/2#。','截面剪力为零时弯矩可以有极值。')
  if t=='截面几何' or t=='弯曲应力' and 35 in p:
   if 35 in p or not n%2:diagram(sec(),'矩形截面，水平形心轴为 z')
   lead=f'矩形截面宽 #b={b}# mm、高 #h={h}# mm。'
   if 35 in p:
    return ('矩形抗弯截面系数',lead+'求对水平形心轴的抗弯截面系数。',b*h*h/6,'mm³','截面二次矩 #I_z=bh^3/12#。','除以最远纤维距离 #h/2#，得 #W_z=bh^2/6#。','高度的指数为二。')
   if n%2:
    return ('平行移轴',lead+'求对底边轴的惯性矩。',b*h**3/3,'mm⁴','水平形心轴惯性矩 #I_z=bh^3/12#，截面面积 #A=bh#。',"底边轴 #z'# 与 #z# 平行，相距 #h/2#，故 #I_{z'}=I_z+A(h/2)^2=bh^3/3#。",'移轴距离取两平行轴的垂距。')
   return ('截面惯性半径',lead+'求对水平形心轴的惯性半径。',h/sqrt(12),'mm','截面二次矩为 #bh^3/12#，面积为 #bh#。','惯性半径是二次矩与面积之比的平方根，#i_z=h/√12#。','惯性半径是长度。')
  if t=='弯曲应力':
   if 37 in p or 38 in p:
    diagram(sec(),'矩形截面及中性轴')
    return ('矩形梁的中性轴切应力',f'矩形梁宽 #b={b}# mm、高 #h={h}# mm，截面剪力 {P} kN。求中性轴处切应力大小。',1500*P/b/h,'MPa','形心轴处上半截面对形心轴静矩为 #bh^2/8#。','代入 #τ=VQ/(I_z b)#，得 #τ=1.5V/(bh)#，剪力以 N 计。','中性轴处弯曲正应力为零，切应力可不为零。')
   if 48 in p:
    return ('双向弯曲角点校核',f'矩形梁宽 #b={b}# mm、高 #h={h}# mm，两主轴弯矩分别为 #M_z={P}# kN·m、#M_y={n}# kN·m。求角点最大拉应力。',6e6*(P/b/h**2+n/h/b**2),'MPa','看正 #x# 截面，#+x# 向外、#+y# 向上、#+z# 向左。按右手定则，两弯矩分别沿各自正轴。#σ_x=M_y z/I_y-M_z y/I_z#。',f'左下角 #z=b/2#、#y=-h/2#，两项均为拉应力。取 #M_z={P}×10^6# N·mm、#M_y={n}×10^6# N·mm，#σ_{{max}}=6M_z/(bh^2)+6M_y/(hb^2)#。','矩形的两主轴截面系数不同。')
   return ('中性轴与线性分布',f'矩形截面宽 #b={b}# mm、高 #h={h}# mm，受正弯矩 {P} kN·m（下缘受拉）。求中性轴下方 {b/2:g} mm 处的拉应力。',P*1e6*(b/2)/(b*h**3/12),'MPa','纯弯曲时中性轴通过形心，#I_z=bh^3/12#。',f'取到中性轴的距离 #y={b/2:g}# mm，拉应力 #σ=|M|y/I_z={P}×10^6×{b/2:g}/({b}×{h}^3/12)# MPa。','该点位于形心轴和下边缘之间。')
  if 36 in p:
   b=120+4*n; h=120;th=20
   yc=(20*h*(h/2)+b*th*(h+th/2))/(20*h+b*th)
   I=20*h**3/12+20*h*(yc-h/2)**2+b*th**3/12+b*th*(h+th/2-yc)**2
   return ('非对称截面的控制边缘',f'T 形截面上翼缘宽 {b} mm、厚 20 mm，居中的腹板高 120 mm（不含翼缘）、厚 20 mm。承受绕水平形心轴的正弯矩 {P} kN·m。求绝对值最大的弯曲正应力。',P*1e6*max(yc,140-yc)/I,'MPa',f'从腹板底边向上量。腹板和翼缘的面积分别为 2400、{20*b} mm²，分块形心高度分别为 60、130 mm。组合形心 #y_c=(2400×60+{20*b}×130)/(2400+{20*b})# mm。',
    f'移至水平形心轴，腹板 #I_w=20×120^3/12+2400(y_c-60)^2#，翼缘 #I_f={b}×20^3/12+{20*b}(130-y_c)^2#，单位均为 mm⁴。因 #y_c>140-y_c#，下缘受拉且绝对值最大。用未舍入的形心位置，得 #σ_{{max}}={P}×10^6 y_c/(I_w+I_f)# MPa。','计算腹板面积时避免与翼缘重叠。')
  check=37 in p or 38 in p
  if 31 in p:
   diagram(cant(),'悬臂梁自由端受集中力')
   return ('由端载反求截面高度',f'悬臂梁长 #c={L}# m，末端竖直向下的力 #P={P}# kN。矩形等截面宽 {b} mm，许用正应力 150 MPa。仅按抗弯强度求最小高度。',sqrt(6*P*L*1e6/(150*b)),'mm','固定端危险，#M=Pc#。矩形截面系数为 #bh^2/6#。',f'取 #M={P}×{L}×10^6# N·mm。令 #6M/(bh^2)=150#，得 #h=√(6×{P}×{L}×10^6/(150×{b}))# mm。','最小尺寸选型应向上取整。')
  dist=n%2==0
  diagram(simple(dist=dist,tag='q' if dist else 'P')+label(280,160,'c'),'简支梁全跨受均布载荷' if dist else '简支梁受跨中集中力')
  mm=P*L*L/8 if dist else P*L/4;v=P*L/2 if dist else P/2
  sigma=mm*6e6/b/h**2; tau=1500*v/b/h
  return ('正应力与切应力校核' if check else '由弯矩峰值校核强度',f'简支矩形梁跨度 #c={L}# m，截面宽 {b} mm、高 {h} mm。'+(f'全跨均布向下载荷 {P} kN/m。' if dist else f'跨中向下集中力 {P} kN。')+('求最大弯曲正应力与最大横截面切应力的绝对值。' if check else '求最大弯曲正应力的绝对值。'),(f'正应力 {num(sigma)} MPa，切应力 {num(tau)} MPa。' if check else sigma),'MPa',f'反力均为 {v:g} kN。跨中弯矩最大，'+('#M=qc^2/8#' if dist else '#M=Pc/4#')+f'，为 {mm:g} kN·m。',f'#σ_m=6×{num(mm*1e6)}/({b}×{h}^2)# MPa。'+(f'支座内侧剪力最大，#τ_m=1.5×{num(v*1000)}/({b}×{h})# MPa。' if check else ''),'正应力峰值在边缘，切应力峰值在中性轴上。')
 if t in ('组合变形','偏心拉压'):
  b=120+6*n;h=2*b;a=b*h;P=40+7*n;e=10+2*n
  if 51 in p:
   diagram(shaft(tension=True,length=False),'轴向拉力与扭矩共同作用于实心圆轴')
   return ('拉扭组合的危险点',f'实心轴直径 #d={40+n}# mm，受轴向拉力 {P} kN 和扭矩 {n*28} N·m，不计应力集中。求外缘按第四强度理论的相当应力。',hypot(4000*P/pi/(40+n)**2,sqrt(3)*16*n*28000/pi/(40+n)**3),'MPa',f'截面面积 #A=πd^2/4=π×{40+n}^2/4# mm²，抗扭截面系数 #W_p=πd^3/16=π×{40+n}^3/16# mm³。取轴力 #N={1000*P}# N、扭矩 #T={n*28000}# N·mm。',
    f'外缘拉应力 #σ=N/A={1000*P}/A# MPa，最大切应力 #τ=T/W_p={n*28000}/W_p# MPa。按第四强度理论，#σ_{{r4}}=√(σ^2+3τ^2)#，即 #√(({1000*P}/A)^2+3({n*28000}/W_p)^2)# MPa。','扭转切应力在表面达峰值。')
  diagram(ecc(b, b*0.14 if 50 in p and n%2 else e),'轴向压力在截面宽度方向偏心 e，作用点标为圆圈内叉号')
  lead=f'短柱矩形截面宽 #b={b}# mm、高 #h={h}# mm，轴向压力作用线与形心的偏移仅沿宽度方向。忽略二阶效应。'
  if 50 in p and n%2:
   return ('截面核心与偏心限值',lead+f'压力为 {P} kN，截面不出现拉应力时最大偏心距是多少？',b/6,'mm','较远边缘压应力为 #P/(bh)-Pe/(hb^2/6)#。',f'令该式为零并约去正的压力，得 #e=b/6={b}/6# mm。','核心半径沿偏心方向取相应的截面尺寸。')
  return ('轴力与偏心弯矩叠加',lead+f'压力 {P} kN，偏心距 #e={e}# mm。求压力侧边缘压应力的大小。',P*1000/a*(1+6*e/b),'MPa','将偏心压力移至形心，得到压力 P 和力偶 Pe。',f'压力侧两项相加，#σ=P/(bh)+6Pe/(hb^2)#，代入 #P={P*1000}# N、#b={b}# mm、#h={h}# mm、#e={e}# mm。','另一侧两项相减。')
 if t in ('应力状态','强度理论'):
  a=20+4*n;b=4+n;v=8+n*2
  if t=='强度理论':
   j=pick(1,2,3,4)
   val=[a,a+0.3*b,a+b,sqrt(a*a+b*b+a*b)][j-1]
   eq=['σ_1','σ_1-ν(σ_2+σ_3)','σ_1-σ_3','√(σ_1^2+σ_3^2-σ_1σ_3)'][j-1]
   return ('主应力与失效准则',f'某点三个主应力依次为 {a}、0、−{b} MPa，泊松比 0.30。按第{j}强度理论求相当应力。',val,'MPa','核对主应力已降序排列，注意第三主应力为负。',f'本应力状态的相当应力为 #{eq}#，代入主应力计算。','第二理论用最大主拉应变，第三理论用最大切应力，第四理论用畸变能。')
  if 46 in p:
   return ('广义胡克定律',f'薄板处于平面应力状态，两主方向正应力为 {a}、−{b} MPa。取 #E=200# GPa，#ν=0.3#。求垂直板面的压缩应变绝对值，单位为微应变。',.3*(a-b)/200000*1e6,'με','板面法向应力为零，但厚度方向应变受面内应力影响。',f'#ε_z=-0.3({a}-{b})/200000#，取绝对值后乘 #10^6#。','平面应力条件不能替换为平面应变条件。')
  if 44 in p and n%2:
   return ('斜截面应力变换',f'受单向拉应力 {a} MPa 的材料，某截面的外法线与拉伸轴成 30°。求该面正应力。',a*.75,'MPa','斜截面面积和法向力都要作投影换算。',rf'#σ_n={a} \cos^2 30°={a}×3/4#。','角度以外法线为准。')
  r=hypot((a+b)/2,v)
  return ('应力圆的半径' if n%2 else '最大面内主应力',f'平面应力单元的 #σ_x={a}# MPa、#σ_y=-{b}# MPa、#τ_{{xy}}={v}# MPa。求'+('面内最大切应力绝对值。' if n%2 else '最大面内主应力。'),r if n%2 else r+(a-b)/2,'MPa',f'圆心 #C=({a}-{b})/2#，半径 #R=√((({a}+{b})/2)^2+{v}^2)#。','所求量为 '+('#R#。' if n%2 else '#C+R#。'),'圆心用正应力之和，半径用正应力之差。')
 if t in ('材料性能','基本概念','轴力与变形','轴向强度','轴向变形','超静定'):
  a=90+20*n;P=5+n;c=400+50*n;E=200000
  if t=='超静定':
   dt=12+4*n
   diagram(wall()+wall(470,1)+beam(80,92,390,20)+label(280,65,'ΔT > 0'),'均质杆在两固定端之间均匀升温')
   return ('固定端约束与热应力',f'两端完全固定的均质直杆初始无应力，温度均匀上升 {dt} ℃。取 #E=200# GPa，线膨胀系数为每摄氏度 0.000012。杆保持线弹性且不失稳，求压应力大小。',2.4*dt,'MPa','约束使总伸长为零，弹性压缩量等于自由热膨胀量。',f'#|σ|=EαΔT=200000×0.000012×{dt}#。','自由伸长时不会产生这项压应力。')
  if t=='材料性能' and 16 in p:
   length=60+5*n;stretch=5+n
   if n%3==0:
    return ('拉伸试验的断面收缩率',f'圆试样原直径 {n+12} mm，拉断后颈缩处直径 {n+5} mm。求断面收缩率。',100*(1-((n+5)/(n+12))**2),'%','先由圆面积公式计算颈缩面积与原截面面积之比。',f'#ψ=1-({n+5}/{n+12})^2#，换算为百分数。','断面收缩率按面积计算。')
   if n%3==1:
    return ('断后伸长率',f'标准试件原标距 {length} mm，断裂后拼合测得标距 {length+stretch} mm。求断后伸长率。',100*stretch/length,'%',f'永久伸长量为 {stretch} mm。',f'#δ={stretch}/{length}#，换算成百分数。','分母采用原标距。')
   return ('工程应力与抗拉强度',f'单向拉伸试验得到最大力 {P} kN，对应瞬时截面面积 {a-20} mm²，原面积 {a} mm²。求材料抗拉强度。',P*1000/a,'MPa','抗拉强度取工程应力峰值。',f'#σ_b={1000*P}/{a}#。','抗拉强度使用原截面面积。')
  if t=='轴向变形':
   return ('自重引起的轴向伸长','均质等截面杆竖直悬挂，上端固定，长 12 m，单位体积重 78 kN/m³，弹性模量 200 GPa，自由端无附加载荷。求总伸长。',78000*12**2/4e11*1000,'mm','令杆长 #c#、截面面积 #A#、单位体积重 #γ#。从自由端向上量 #x#，#q=γA#，#N(x)=qx#，故 #ε(x)=N(x)/(EA)=γx/E#。','自由端无集中力。沿全长积分得 #Δc=γc^2/(2E)#。用 #γ=78000# N/m³、#E=200×10^9# Pa，伸长为 #78000×12^2/(2×200×10^9)# m，再乘 1000 换成 mm。','变轴力应分段或积分。')
  if 17 in p or t=='轴向强度':
   if 9 in p or n%3==0 and t=='轴向强度':
    diagram(line(280,138,120,45.624)+line(280,138,440,45.624)+ceiling_pin(120,45.624)+ceiling_pin(440,45.624)+hinge(280,138)+force(280,145,280,196)+label(309,181,'P')+label(166,41,'30°')+label(394,41,'30°'),'两根对称拉杆的上端铰支，下端共铰于受力节点，各杆与水平成三十度')
    return ('节点平衡与拉杆选型',f'两根等长轻杆上端分别铰支，下端共铰于同一节点，左右对称，与水平各成 30°。节点受竖直向下力 {P*4} kN。销接杆的许用拉应力均为 {a} MPa，仅考虑轴向拉伸，求单根所需最小面积。',P*4000/a,'mm²','由对称性，杆力相同。竖直方向 #2N sin 30°=P#。',f'由 #\\sin 30°=1/2#，单杆拉力为 {P*4} kN，即 {P*4000} N。#S=N/[σ]={P*4000}/{a}# mm²。','不能直接把总载荷平分作为轴力。')
   diagram(axial(length=False),'等直拉杆受端部轴力')
   if n%2==0:
    return ('给定载荷的拉杆选型',f'拉杆受力 #P={P*3}# kN，材料屈服强度 {a*2} MPa，安全系数 2。按轴向强度求最小横截面积。',P*3000/a,'mm²',f'许用应力为 #{2*a}/2={a}# MPa。',f'#S=P/[σ]={3000*P}/{a}# mm²。','许用应力中已经计入安全系数。')
   return ('许用应力与许可载荷',f'直杆净面积 #S={a}# mm²，材料屈服极限 {220+10*n} MPa，安全系数 2。忽略应力集中，求许可拉力。',a*(110+5*n)/1000,'kN',f'取许用应力 #[σ]={220+10*n}/2# MPa。',f'令 #P=S[σ]={a}×{220+10*n}/2# N，除以 1000 换算为 kN。','有孔截面按净面积校核。')
  if 5 in p or 4 in p:
   if 46 in p or n%2:
    return ('各向同性材料的弹性常数',f'各向同性线弹性试样的弹性模量为 {150+5*n} GPa，泊松比为 0.25。求剪切模量。',(150+5*n)/2.5,'GPa','各向同性线弹性材料只有两个独立弹性常数。','#G=E/[2(1+ν)]#。','关系式有材料假设前提。')
   return ('轴向刚度与位移限制',f'构件承受 {P} kN 拉力，规定轴向位移不得超过 {n/10:g} mm。若力与位移呈线性关系，求所需最小等效轴向刚度 #k#。',P*10/n,'kN/mm','刚度条件要求 #δ≤[δ]#。',f'由 #k=P/δ# 得 #k≥{P}/{n/10:g}# kN/mm。','构件刚度单位为力除以位移。')
  if n%3==0 and t=='轴力与变形':
   diagram(wall()+beam(80,81,184,42)+beam(264,92,182,20)+force(446,102,532,102)+label(173,63,'2S')+label(356,70,'S')+label(490,73,'P'),'等长阶梯拉杆的两段面积分别为 2S 和 S')
   return ('分段变形的累加',f'同材质两段串联拉杆，每段长 {c} mm，截面面积分别为 {2*a} 和 {a} mm²。端部拉力 {P} kN，#E=200# GPa。求总伸长。',P*1000*c*1.5/(E*a),'mm','两段轴力相等，细段伸长量是粗段的两倍。',f'#Δc={1000*P}×{c}×(1/{2*a}+1/{a})/200000#。','两段长度不能再重复相加。')
  diagram(axial(),'轴向拉力 P 作用于面积 S 的杆端')
  stress=1000*P/a
  return ('线应变与胡克定律' if n%2 else '轴向伸长量',f'线弹性杆的 #c={c}# mm、#S={a}# mm²、#E=200# GPa，承受拉力 #P={P}# kN。求'+('轴向应变（微应变）。' if n%2 else '伸长量。'),stress/E*(1e6 if n%2 else c),'με' if n%2 else 'mm',f'正应力 #σ={1000*P}/{a}# MPa，应变 #ε=σ/200000#。','将应变乘 #10^6#。' if n%2 else f'#Δc=ε×{c}# mm。','应变无量纲，伸长量有长度单位。')
 if t=='剪切挤压':
  d=12+n;h=n+3;P=6+n
  base=f'双耳板连接由一根直径 #d={d}# mm 的销钉传递 {P} kN 拉力，中板厚 {h} mm，载荷对称。'
  v=P*2000/(pi*d*d);w=P*1000/(d*h)
  if 21 in p and 22 in p and k=='填空':
   return ('双剪与挤压的比较',base+'分别求销钉平均切应力和中板平均挤压应力。',f'切应力 {num(v)} MPa，挤压应力 {num(w)} MPa。','','两个剪切面各传 #P/2#。单面面积 #πd^2/4#，双剪总面积 #2(πd^2/4)#。中板承受全载，投影承压面积 #A_{bs}=dh#。',f'取 #P={P*1000}# N。#τ=P/(2πd^2/4)={P*1000}/(2π×{d}^2/4)# MPa，#σ_{{bs}}=P/(dh)={P*1000}/({d}×{h})# MPa。','中板的承压力不除以二。')
  if 22 in p:
   return ('中板的承压投影面积',base+'求中板的平均挤压应力。',w,'MPa','中板传递全部轴力，中板挤压面积按投影计算，#A_{bs}=dh#。',f'#σ={1000*P}/({d}×{h})#。','投影面积不乘圆周率。')
  return ('销钉双剪',base+'求销钉在一个剪切面上的平均切应力。',v,'MPa','每个剪切面承受 #P/2#，单面面积 #πd^2/4#，双剪总面积 #2(πd^2/4)#。',f'#τ={1000*P}/(2π×{d}^2/4)#。','销钉应按圆截面积计算。')
 raise ValueError(row)

def mathtext(s):
 while '√' in s:
  i=s.rfind('√')
  end=i+1
  if s[end]=='(':
   depth=1
   while depth:
    end+=1
    depth+=(s[end]=='(')-(s[end]==')')
   s=s[:i]+r'\sqrt{'+s[i+2:end]+'}'+s[end+1:]
  else:
   end+=len(re.match('[0-9]+',s[end:])[0])
   s=s[:i]+r'\sqrt{'+s[i+1:end]+'}'+s[end:]
 def tex(m):
  seg=m.group(1).replace('ρ',r'\rho ').replace('′',"'").replace('°',r'^{\circ}')
  for char,cmd in zip('πστθγαΔφδεωνλψ≥≤≈±',('pi','sigma','tau','theta','gamma','alpha','Delta','varphi','delta','varepsilon','omega','nu','lambda','psi','ge','le','approx','pm')):
   seg=seg.replace(char,chr(92)+cmd+' ')
  return '$'+seg+'$'
 return re.sub(r'#([^#]+)#',tex,s).replace('×',r'\times ').replace(' sin ',r'\sin ').replace(' cos ',r'\cos ').replace('°$',r'^{\circ}$')

# Size and stiffness must be rounded up, load and torque limits rounded down.
from decimal import Decimal, ROUND_CEILING, ROUND_FLOOR
limits = {
 '由端载反求截面高度':1,'给定载荷的拉杆选型':1,'节点平衡与拉杆选型':1,'轴向刚度与位移限制':1,
 '圆轴的强度储备':-1,'稳定许可压力':-1,'强度和转角双重限制':-1,'许用应力与许可载荷':-1,
 '截面核心与偏心限值':-1,
}
def bounded(v,side,places=None):
 x=Decimal(str(v))
 quantum=Decimal(1).scaleb(x.adjusted()-7 if places is None else -places)
 y=x.quantize(quantum,rounding=ROUND_CEILING if side==1 else ROUND_FLOOR)
 return format(y.normalize(),'f')

def choice_values(key,x,title):
 # Preserve the original answer letter but replace the distractors.
 positions=[0,1,2,3]
 random.Random(key).shuffle(positions)
 central=positions.index(0)
 r=random.Random('misconceptions/'+key)
 pairs={
  '销钉双剪':(0.5,2),'矩形抗弯截面系数':(0.5,2),
  '矩形梁的中性轴切应力':(2/3,1.5),'弹性屈曲临界力':(0.25,4),
  '力矩的垂直分量':(1/sqrt(3),sqrt(3)),
  '屈曲方向与柔度':(0.5,2),'扭转表面的斜向应变':(0.5,2),
  '光滑接触的法向约束':(0.5,sqrt(2)),'中板的承压投影面积':(0.5,2)
 }
 low,high=pairs.get(title,(r.choice([0.5,0.6,2/3,0.75,0.8]),r.choice([1.25,4/3,1.5,2])))
 smaller=[low]+r.sample([v for v in (0.25,1/3,0.4,0.5,0.625,2/3,0.75,0.8,0.875) if abs(v-low)>0.07],2)
 larger=[high]+r.sample([v for v in (1.125,1.2,1.25,4/3,1.5,5/3,2,2.5,3,4) if abs(v-high)>0.105],2)
 # A local deterministic seed keeps the choices of other questions stable.
 below=r.randrange(4)
 distractors=smaller[:below]+larger[:3-below]
 r.shuffle(distractors)
 vals=[v*x for v in distractors]
 vals.insert(central,x)
 return vals,central

drawings={}
counts=Counter()
bank=[]
seen=set()
for row in INPUT:
 uid,t,k,p=row['id'],row['t'],row['k'],row['l']
 counts[t]+=1
 n=counts[t]+{'材料性能':12,'基本概念':30,'偏心拉压':10,'约束与二力杆':1}.get(t,0)
 title,stem,x,u,step1,step2,tip=workout()
 supplementary(title)
 assert stem not in seen, (uid,t,stem)
 seen.add(stem)
 typ={'选择':'single','判断':'boolean','填空':'blank','作图':'drawing','证明':'short','计算':'calculation'}[k]
 side=limits.get(title)
 def display(v):
  digits=bounded(v,side) if side and typ!='single' else num(v)
  return '#'+digits+'#'+(' '+u if u else '')
 opts=[]
 ans=x if isinstance(x,str) else display(x)
 rng=random.Random(uid)
 if typ=='single':
  assert isinstance(x,(int,float)) and x>0,uid
  vals,correct_index=choice_values(uid,x,title)
  opts=[display(v) for v in vals]
  assert len(set(opts))==4
  ans='ABCD'[correct_index]
  if uid=='type-109':
   stem=stem.removesuffix('先判断能否使用欧拉公式，再求临界应力。')+'先校核欧拉公式的适用条件，再选出最接近该压杆临界应力的数值。'
  else:
   stem+=' 选择最接近的结果。'
 if typ=='boolean':
  assert isinstance(x,(int,float))
  correct=bool(rng.randrange(2))
  stem+=' 有同学得到 '+display(x if correct else x*2)+'（按五位有效数字比较），这一结果是否正确？'
  opts=['正确','错误']
  ans='A' if correct else 'B'
 conclusion=(display(x) if not isinstance(x,str) else x)
 if title=='合力偶的方向与大小':
  assert not opts and x>0
  ans=conclusion=f'#+{num(x)}# {u}，方向为逆时针。'
 if not isinstance(x,str) and (not side or typ=='single') and not isclose(float(num(x)),x,rel_tol=1e-13):
  conclusion='#≈'+conclusion[1:]
 if title=='临界应力与适用区间':
  conclusion='适用欧拉公式，临界应力 '+conclusion
  if uid in ('type-052','type-157'):
   ans='适用欧拉公式，临界应力约为 '+ans
 if title in ('双剪与挤压的比较','正应力与切应力校核','单载荷下的内力图'):
  if title!='单载荷下的内力图' or '近似值' in step2:
   conclusion='以下为近似值。'+conclusion
 if opts: conclusion+='，选 '+ans+'。'
 if side:
  direction='向上' if side==1 else '向下'
  relation='至少取' if side==1 else '至多取'
  limited=bounded(x,side,2)
  if typ=='single':
   conclusion='理论界限'+('为 ' if '≈' not in conclusion else ' ')+conclusion
  else:
   ans=('理论下限' if side==1 else '理论上限')+'约为 '+display(x)
   conclusion=ans
  step2+=f' 选型按未舍入的界限{direction}取值。若按 0.01 {u} 分档，{relation} #{limited}# {u}。'
  if title=='由端载反求截面高度':
   step2+=f' 若按整毫米选用，最小为 #{bounded(x,side,0)}# mm。'
 text=f'**1. 建立关系**　{step1}\n\n**2. 代入求解**　{step2}\n\n**结果**　{conclusion}\n\n**易错点**　{tip}'
 bank.append(dict(id=uid,group=row['group'],title=title,area=t,kind=k,type=typ,difficulty='hard' if len(p)>=4 or typ=='short' else 'medium' if typ in ['drawing','calculation'] or len(p)>1 else 'easy',stem=mathtext(stem),options=list(map(mathtext,opts)),answer=[mathtext(ans)],explanation=mathtext(text)))
 # Specialized figures use the final prompt as their single source of dimensions.
 for solution, drawing in ((False, section_figure(bank[-1]) or load_figure(bank[-1])),
                           (True, load_figure(bank[-1],solution=True))):
  if drawing:
   body,alt,height=drawing
   assert uid+('-solution' if solution else '') not in drawings,uid
   diagram(body,alt,solution=solution,height=height)
assert len(bank)==304
for name,v in [('bank',bank),('drawings',drawings)]:put(HERE/(name+'.json'),json.dumps(v,ensure_ascii=False,indent=2))
for path,body in FILES.items():
 if '--check' in sys.argv:
  if path.read_bytes()!=body:raise ValueError(path)
 elif not path.exists() or path.read_bytes()!=body:path.write_bytes(body)
print('items',len(bank),'drawings',len(drawings),'types',len(counts))
