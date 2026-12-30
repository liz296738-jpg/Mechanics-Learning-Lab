"""Independent checkpoints for the 36 selected exercises. See also tests/focus.py."""
import json
from math import pi, sqrt, isclose, hypot
from pathlib import Path
from xml.etree import ElementTree as ET

root = Path(__file__).resolve().parents[1]
data = json.loads((root / 'src/modules/content/pilot/selected.json').read_text(encoding='utf8'))
items = {r['question']['id']: r['question'] for g in data for r in g['items']}
tested = set()


def check(key, *pairs):
    q = items.get('select-' + key + '-v2') or items['select-' + key]
    answer = ''.join(q['answer'])
    text = answer + q['explanation']
    for a, b in pairs:
        if isinstance(a, str):
            assert answer == a and b in text, key
        else:
            assert isclose(a, float(b), abs_tol=.501 * 10**-len(str(b).partition('.')[2])), (key,a,b)
            assert str(b) in text, (key,b)
    tested.add(q['id'])
    assert q['source'] in ('讲义模型改编题','基础辨析题') or q['source'].startswith('教材配套题 · 《精编工程力学习题同步解答》')
    assert q['stem'].count('$') % 2 == 0 and q['explanation'].count('$') % 2 == 0
    assert ET.parse(root/'public/mechanics'/(q['id']+'.svg')).getroot().attrib['viewBox']=='0 0 480 220'


check('base-01', ('B', r'4\sqrt3'))
check('base-02', ('C', '-27'), (-9*3**2/3,-27))
check('base-03', ('B', '永久伸长'), (100*(.006-300/200000),.45))
check('base-04', ('AC', '向上移动'), (750*.004,3))
check('base-05', ('B', r'20\sqrt3'), (sqrt(120**2/12)/sqrt(3),20))
check('base-06', ('C','拉应力'), (100*.3,30))

M = 80*30+40*50-110*30-2000
check('statics-01',(40-80-110,-150),(M,-900),(M/150,-6))
check('statics-02',(2*(75000*sqrt(2)/(5*110)+5),395.7))
check('statics-03',(3.2**2/2/2.4/.5*15,64),((3.2-3.2**2/2/2.4)*15,16))
check('statics-04',((3*1.5-3/2),3))
check('statics-05',(50000/(200*pi),79.6),(50000/(20*80),31.25))
check('axial-01')
check('axial-02',(3*1e4*500/2e5/1000,.075),(1e4*500/2e5/1000,.025))
check('axial-03')
check('axial-04')
As,Ac=126*pi,225*pi
N=.0009/(1/(As*210000)+1/(Ac*110000))
check('axial-05',(N,36157.85),(N/As,91.34),(N/Ac,51.15),(300*(.0018+N/As/210000),.67))
check('shaft-01',('B','36.75'),(9550*17/180*1000*16/pi/50**3,36.75))
check('shaft-02',(4000/(24.75*8),20.2),(4e6/24.75/8/150,135))
check('shaft-03')
rot=lambda T,L,d,k: 32*T*L*180/(80000*pi**2*d**4*(1-k**4))
a=rot(-1146000,500,62,.8)
c=rot(764000,1000,49,0)
check('shaft-04',(a,-.48),(c,.97),(a+c,.49))
for T,d,k in [(1146000,62,.8),(764000,49,0)]:
    assert rot(T,1000,d,k)<1<rot(T,1000,d-1,k)
    assert 16*T/(pi*d**3*(1-k**4))<80
check('shaft-05',(160*pi*30**3/32/hypot(200,180)/1000,1.576))
check('beam-01')
check('beam-02',(50000*3000**2/2/2e5/15760e4*1000,7.138),(50000*3000**3/3/2e5/15760e4,14.28))
check('beam-03')
I=24*220**3/12+24*220*100**2+220*60**3/12+220*60*40**2
check('beam-04',(220*60*40/(100*220),24),(I/1e6,99.2),(40e6*210/I,84.7))
check('beam-05')
check('stress-01', (600*30*4/sqrt(3)/1000,41.57),(90/sqrt(3),51.96))
check('stress-02',(-4-22-33*sqrt(3)/2,-54.58),(-44*sqrt(3)/2+33/2,-21.6),(-4+hypot(44,33),51),(-4-hypot(44,33),-59))
I=(122*280**3-113.5*252.6**3)/12
assert round(I/1e6,2)==70.73
I=round(I/1e6,2)*1e6  # 题解先将惯性矩取至 70.73 × 10⁶ mm⁴
tau=2e5*122*13.7*133.15/8.5/I
check('stress-03',(I/1e6,70.73),(84e6*140/I,166.27),(tau+2e5*126.3**2/2/I,96.59),(tau,74.03),(hypot(150,2*74.03),210.76))
check('stress-04',(4e6*(sqrt(3)/2*6/120/160**2+.5*6/160/120**2),11.97),(5*2*4000**4/(384*1e4)*hypot(sqrt(3)/2*12/120/160**3,.5*12/160/120**3),20.2))
check('stress-05',*((-25000/15000+sy*8+sz*2.5,v) for sy,sz,v in [(1,1,8.83),(1,-1,3.83),(-1,-1,-12.17),(-1,1,-7.17)]))
p=pi**3*210000*75**4/64/1800**2/1000
check('column-01',(p,993.55),(p/120,8.28))
k=300*sqrt(12)/12
check('column-02',(k,86.6),(round(304-1.12*k)*.36,74.52),(round(235-.0068*k*k)*.36,66.24))
check('column-03',(pi**3*200000*25**4/64/2000**2/1000,9.46),(pi**2*2e5*40*20**3/12/1e6/1000,52.64),(pi**2*2e5*122e4/4e6/1000,602.05))
check('column-04',(pi**2*1.58e6/(3000**2*3557.8*12.5e-6),38.96))
p=(304-1.12*80)*pi*.4
check('column-05',(p,269.42),(p*sqrt(7)/6,118.8),(p*sqrt(7)/12,'59.40'),(160/(.3*1e6/185000+9*sqrt(7)/14*1000/3075.6),73.58))

# Symbolic answers and signs are part of the release checks as well.
for key, fragments in {
    "statics-03": ["64q/15",r"32\sqrt3 q/15","16q/15","向左","向上"],
    "statics-04": [r"\sqrt2 ql/2","3ql", "向下"],
    "axial-01": [r"-\gamma Ax",r"-\gamma x",r"-\gamma l^2/(2E)"],
    "axial-02": [r"10^{-4}"],
    "axial-03": [r"\sqrt3 Pl",r"\dfrac{8\sqrt3}{3}+3","向左","向下"],
    "axial-04": [r"F/(1+2\cos^3\alpha)",r"N_{AD}\cos^2\alpha"],
    "shaft-03": [r"{I_{p1}/l_1}{I_{p1}/l_1+I_{p2}/l_2}",r"{I_{p2}/l_2}{I_{p1}/l_1+I_{p2}/l_2}",'反向'],
    "beam-01": ["M_{C^-}=Fa","M_{C^+}=0","M_D=Fa","-F"],
    "beam-03": ["5ql^4/(384EI)","ql^3/(24EI)"],
    "beam-05": ["3ql/8","-ql^2/8","9ql^2/128"],
    "stress-03": ["强度不满足"],
}.items():
    answer = items['select-'+key+'-v2']['answer'][0]
    assert all(k in answer for k in fragments), key
assert tested==set(items)
assert sum(k.endswith('-v2') for k in tested)==29
assert sum(q['source']=='讲义模型改编题' for q in items.values())==22
print(len(tested),'exercises checked')
