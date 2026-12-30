import type { LessonDraft } from "./types";

const tex = String.raw;

export const strength = [
  {
    page: 43,
    id: "stress-element",
    title: "从截面内力到一点的应力状态",
    summary: "先定截面，再定点和面，用同一位置的正应力与切应力描述微元。",
    body: tex`截面内力是整块截面上分布力的合成结果。要还原到一点，先用截面法求内力，再标出该点到中性轴或圆心的距离。例如实心矩形梁的弯曲正应力随高度线性变化，剪力引起的切应力沿高度近似呈抛物线分布，两种应力的峰值出现在不同位置。

画微元时应注明截面外法线，把法向分量与面内分量分开。若某面的切应力为零，该面就是主平面。主应力可以为零，因此单看正应力的大小不能判断一个面是否为主平面。`,
    formula: tex`\sigma_x=\frac{My}{I_z},\qquad |\tau|=\frac{3|V|}{2bh}\left(1-\frac{4y^2}{h^2}\right)`,
    condition: tex`上式用于宽 $b$、高 $h$ 的均质矩形细长梁，远离载荷引入区。$y$ 从中性轴起算，正弯矩使正 $y$ 侧受拉。仅计弯矩 $M$ 和剪力 $V$。`,
    example: tex`矩形梁宽 $20\,\mathrm{mm}$、高 $40\,\mathrm{mm}$。某截面弯矩为 $160\,\mathrm{N\cdot m}$，剪力为 $4\,\mathrm{kN}$。比较受拉边缘和中性轴处的应力。`,
    steps: [
      tex`求面积 $A=800\,\mathrm{mm^2}$ 和截面系数 $W_z=bh^2/6=5333.3\,\mathrm{mm^3}$。`,
      tex`受拉边缘有 $\sigma_x=M/W_z=160000/5333.3\approx30\,\mathrm{MPa}$。此处 $|y|=h/2$，故切应力为零。`,
      tex`中性轴处 $y=0$，正应力为零，切应力幅值为 $3\times4000/(2\times800)=7.5\,\mathrm{MPa}$。两组数据应分开画。`,
    ],
    mistake: tex`把边缘的最大拉应力与中性轴的最大切应力填入同一微元，会虚构出截面上不存在的应力组合。`,
    exercise: [
      tex`直径 $20\,\mathrm{mm}$ 的实心圆杆同时受轴向拉力 $2\pi\,\mathrm{kN}$ 和扭矩 $20\pi\,\mathrm{N\cdot m}$。在距轴线 $5\,\mathrm{mm}$ 的点，求横截面上的正应力、切应力幅值，并判断此面是否为主平面。忽略端部效应。`,
      tex`$\sigma_x=20\,\mathrm{MPa}$，$|\tau|=20\,\mathrm{MPa}$。此处横截面不是主平面。`,
      tex`1. 圆杆的面积 $A=100\pi\,\mathrm{mm^2}$，轴拉正应力为 $2000\pi/A=20\,\mathrm{MPa}$。

2. 圆心极惯性矩 $I_p=\pi d^4/32=5000\pi\,\mathrm{mm^4}$。代入该点半径得 $|\tau|=|T|\rho/I_p=20000\pi\times5/(5000\pi)=20\,\mathrm{MPa}$。

3. 横截面上的切应力非零，所以该面不满足主平面的定义。`,
    ],
  },
  {
    page: 44,
    id: "inclined-plane-stress",
    title: "斜截面的应力变换与转角",
    summary: "用外法线量角，保留切应力方向，再用垂直面复核正负号。",
    body: tex`把同一点的切面转动，截面上的法向和切向分量会随之改变。先画出新截面的外法线，再从 $+x$ 轴量到这条法线，逆时针为正。这里取拉应力为正，正 $x$ 面上向下的切应力为正。

记 $c=(\sigma_x+\sigma_y)/2$、$d=(\sigma_x-\sigma_y)/2$。法线旋转 $\alpha$，公式中用 $2\alpha$。寻找主平面时令 $\tau_\alpha=0$，再比较相隔 $90^\circ$ 的两个面上的正应力，以区分主值大小。`,
    formula: tex`\begin{aligned}\sigma_\alpha&=c+d\cos 2\alpha-\tau_{xy}\sin 2\alpha\\\tau_\alpha&=d\sin 2\alpha+\tau_{xy}\cos 2\alpha\end{aligned}`,
    condition: tex`已知同一点互相垂直两面上的应力，在 $xy$ 平面内旋转法线。若题给的是截面线与坐标轴的夹角，先换算为法线角。`,
    example: tex`取 $\sigma_x=70$、$\sigma_y=10$、$\tau_{xy}=10$，单位均为 $\mathrm{MPa}$。求外法线转过 $45^\circ$ 后的截面应力。`,
    steps: [
      tex`算得 $c=40\,\mathrm{MPa}$、$d=30\,\mathrm{MPa}$，此时 $\cos 2\alpha=0$、$\sin 2\alpha=1$。`,
      tex`法向分量为 $40-10=30\,\mathrm{MPa}$，切向分量为 $30+0=30\,\mathrm{MPa}$。`,
      tex`垂直面的法线角为 $135^\circ$，对应正应力 $50\,\mathrm{MPa}$。两正应力之和仍为 $80\,\mathrm{MPa}$。`,
    ],
    mistake: tex`换用正 $x$ 面向上的切应力为正时，必须同步改写变换式。只改箭头会使含 $\tau_{xy}$ 的项变号。`,
    exercise: [
      tex`某点 $\sigma_x=50\,\mathrm{MPa}$、$\sigma_y=-10\,\mathrm{MPa}$，正 $x$ 面上有向下的切应力 $12\,\mathrm{MPa}$。分别求外法线角为 $-45^\circ$ 和 $45^\circ$ 两个面上的应力。`,
      tex`按 $(\sigma,\tau)$ 排列，依次为 $(32,-30)$ 和 $(8,30)$，单位为 $\mathrm{MPa}$。`,
      tex`1. 根据正号约定，$\tau_{xy}=12\,\mathrm{MPa}$。平均值与半差分别为 $c=20$、$d=30$，单位均为 $\mathrm{MPa}$。

2. 在 $-45^\circ$ 面，二倍角的正弦为 $-1$，余弦为零。故 $\sigma=20+12=32$，$\tau=-30$。

3. 在 $45^\circ$ 面，二倍角的正弦为 $1$，故 $\sigma=20-12=8$，$\tau=30$。垂直面切应力代数值互为相反数。`,
    ],
  },
  {
    page: 45,
    id: "mohr-circle-extremes",
    title: "应力圆与面内、空间最大切应力",
    summary: "应力圆给出面内主值，空间比较还需将面外主应力零纳入排序。",
    body: tex`在横轴为正应力、纵轴为切应力的坐标系中，互相垂直两个面对应的点为 $(\sigma_x,\tau_{xy})$ 与 $(\sigma_y,-\tau_{xy})$。连接两点得到直径，中点横坐标为 $c=(\sigma_x+\sigma_y)/2$。圆与横轴的交点切应力为零，故对应两个面内主应力。

半径 $R$ 表示法线只在原平面内转动时可取得的最大切应力幅值。平面应力状态还存在面外主值零。把零和两个面内主值从大到小排成 $\sigma_1,\sigma_2,\sigma_3$，即可确定空间最大切应力。`,
    formula: tex`R=\sqrt{\left(\frac{\sigma_x-\sigma_y}{2}\right)^2+\tau_{xy}^2},\quad \sigma_\pm=c\pm R,\quad \tau_{\max}=\frac{\sigma_1-\sigma_3}{2}`,
    condition: tex`补零只适用于平面应力状态。若面内主值一正一负或其中之一为零，空间最大切应力幅值恰好等于 $R$。`,
    example: tex`薄板某点的 $(\sigma_x,\sigma_y,\tau_{xy})=(70,40,20)\,\mathrm{MPa}$。求面内和空间最大切应力幅值。`,
    steps: [
      tex`圆心横坐标 $c=55\,\mathrm{MPa}$，半径 $R=\sqrt{15^2+20^2}=25\,\mathrm{MPa}$，即面内最大切应力幅值。`,
      tex`面内主值为 $80$ 和 $30\,\mathrm{MPa}$，补零后最大与最小主应力分别为 $80$ 和 $0\,\mathrm{MPa}$，故空间最大切应力为 $40\,\mathrm{MPa}$。`,
    ],
    mistake: tex`两个面内主值都为负时，面外的零排在第一位。若直接把零当成最小主应力，求出的差值会失去意义。`,
    exercise: [
      tex`平面应力状态下，$\sigma_x=-50\,\mathrm{MPa}$、$\sigma_y=-80\,\mathrm{MPa}$、$\tau_{xy}=20\,\mathrm{MPa}$。求三个主应力及空间最大切应力，并指出与面内结果相差多少。`,
      tex`主应力为 $(0,-40,-90)\,\mathrm{MPa}$。空间最大切应力为 $45\,\mathrm{MPa}$，比面内值大 $20\,\mathrm{MPa}$。`,
      tex`1. 圆心在负半轴，$c=-65\,\mathrm{MPa}$，半径 $R=\sqrt{15^2+20^2}=25\,\mathrm{MPa}$。

2. 圆的左右端为 $-90$ 和 $-40\,\mathrm{MPa}$。面外主应力零大于两个面内主值。

3. 空间最大切应力为 $[0-(-90)]/2=45\,\mathrm{MPa}$，与面内半径相差 $45-25=20\,\mathrm{MPa}$。`,
    ],
  },
  {
    page: 46,
    id: "three-dimensional-hooke-law",
    title: "广义胡克定律与厚度约束",
    summary: "区分表面自由和变形受限，利用泊松效应求厚度变化或约束应力。",
    body: tex`材料沿一个方向受拉时，垂直于它的方向通常会收缩。多向加载下，某方向的总线应变包含该方向应力直接造成的伸缩，以及另两向正应力引起的横向变形。记弹性模量为 $E$，泊松比为 $\mu$。

薄板上下表面自由时可近似取 $\sigma_z=0$，厚度仍可能变化。若刚性装置强制厚度保持不变，应改用 $\varepsilon_z=0$ 求出约束正应力。工程切应变则由同一剪切方向上的切应力和切变模量 $G$ 决定。`,
    formula: tex`\varepsilon_z=\frac{\sigma_z-\mu(\sigma_x+\sigma_y)}{E},\qquad \gamma_{xy}=\frac{\tau_{xy}}{G}`,
    condition: tex`均匀各向同性材料，小变形、线弹性，忽略温差等附加应变。循环调换 $x,y,z$ 可得另外两个正应变。`,
    example: tex`厚 $5\,\mathrm{mm}$ 的薄板面内双向受拉，$\sigma_x=100\,\mathrm{MPa}$、$\sigma_y=60\,\mathrm{MPa}$，厚度方向自由。取 $E=200\,\mathrm{GPa}$、$\mu=0.30$，求厚度改变量。`,
    steps: [
      tex`统一单位并代入 $\sigma_z=0$，得到 $\varepsilon_z=-0.30(100+60)/200000=-2.4\times10^{-4}$。`,
      tex`厚度改变量为 $\Delta t=t\varepsilon_z=-0.0012\,\mathrm{mm}$，负号表示变薄。`,
    ],
    mistake: tex`只要另外两向正应力的泊松效应没有抵消，就不能用 $E\varepsilon_x$ 直接代替 $\sigma_x$。`,
    exercise: [
      tex`一试件受 $\sigma_x=80\,\mathrm{MPa}$、$\sigma_y=-20\,\mathrm{MPa}$，双向约束装置使 $z$ 向应变为零。取 $E=200\,\mathrm{GPa}$、$\mu=0.25$，求 $\sigma_z$ 和 $\varepsilon_x$。`,
      tex`$\sigma_z=15\,\mathrm{MPa}$，$\varepsilon_x=4.0625\times10^{-4}$。`,
      tex`1. 由 $\varepsilon_z=0$ 得 $\sigma_z=\mu(\sigma_x+\sigma_y)=0.25(80-20)=15\,\mathrm{MPa}$。约束需提供拉应力以阻止厚度收缩。

2. 轮换下标，$\varepsilon_x=[\sigma_x-\mu(\sigma_y+\sigma_z)]/E$。

3. 代入 $E=200000\,\mathrm{MPa}$，得 $\varepsilon_x=[80-0.25(-20+15)]/200000=4.0625\times10^{-4}$。`,
    ],
  },
  {
    page: 47,
    id: "failure-criteria",
    title: "四种强度理论与相当应力",
    summary: "从失效形式选强度理论，把多轴应力状态化为可与许用值比较的标量。",
    body: tex`先把主应力按代数值降序排列。若关注脆性拉断，第一理论检查最大拉应力 $\sigma_{r1}=\sigma_1$。第二理论从最大拉应变出发，将其乘以 $E$，得到 $\sigma_{r2}=\sigma_1-\mu(\sigma_2+\sigma_3)$，适用范围较窄。

对延性金属的屈服，第三理论考察最大切应力，第四理论考察材料改变形状的弹性能。给三个主应力同时加上同一个常数，各主应力之差不变，后两种理论的结果也不变。`,
    formula: tex`\begin{aligned}\sigma_{r3}&=\sigma_1-\sigma_3\\\sigma_{r4}&=\sqrt{\frac{\Delta_{12}^2+\Delta_{23}^2+\Delta_{31}^2}{2}}\end{aligned}`,
    condition: tex`记 $\Delta_{ij}=\sigma_i-\sigma_j$。按题设指定的理论和相应许用应力校核 $\sigma_r\le[\sigma]$。未指定时，应结合材料、受力和预期失效形式选用。`,
    example: tex`延性材料某点处于纯剪状态，切应力为 $45\,\mathrm{MPa}$。若给定许用正应力为 $85\,\mathrm{MPa}$，分别按第三、第四理论比较。`,
    steps: [
      tex`纯剪应力圆以原点为圆心，三个主应力为 $(45,0,-45)\,\mathrm{MPa}$。`,
      tex`第三理论给出 $\sigma_{r3}=90\,\mathrm{MPa}$，超过许用值。`,
      tex`第四理论给出 $\sigma_{r4}=45\sqrt3\approx77.9\,\mathrm{MPa}$，未超过许用值。两者采用的屈服判据不同。`,
    ],
    mistake: tex`第三理论的相当应力为 $2\tau_{\max}$。把 $\tau_{\max}$ 直接与许用正应力比较会漏掉系数 2。`,
    exercise: [
      tex`给定三个主应力为 $10$、$90$、$50\,\mathrm{MPa}$，泊松比为 $0.25$。依次求第一至第四理论的相当应力。`,
      tex`依次为 $90$、$75$、$80$、$40\sqrt3\approx69.3\,\mathrm{MPa}$。`,
      tex`1. 排序后 $(\sigma_1,\sigma_2,\sigma_3)=(90,50,10)\,\mathrm{MPa}$，第一理论取 $90\,\mathrm{MPa}$。

2. 第二理论计入横向效应，得 $90-0.25(50+10)=75\,\mathrm{MPa}$。第三理论取最大差值 $90-10=80\,\mathrm{MPa}$。

3. 第四理论计算三对差，得 $\sqrt{(40^2+40^2+80^2)/2}=40\sqrt3\,\mathrm{MPa}$。`,
    ],
  },
  {
    page: 48,
    id: "biaxial-bending",
    title: "斜弯曲的应力叠加与中性轴",
    summary: "沿两条形心主轴分解弯矩，用带符号的点坐标确定哪一角受拉最大。",
    body: tex`两向弯矩各自使截面一边伸长、另一边缩短。取截面形心为原点，令正 $M_z$ 使正 $y$ 侧受拉，正 $M_y$ 使正 $z$ 侧受拉。给定一点后，先判断两项是相互加强还是抵消。

无轴力时，令合正应力为零便得到过形心的中性轴。矩形截面上应力随坐标线性变化，极值可在四角找到。若截面两主轴惯性矩不等，合弯矩的大小本身不足以确定最大应力。`,
    formula: tex`\sigma(y,z)=\frac{M_z y}{I_z}+\frac{M_y z}{I_y},\qquad \sigma(y,z)=0\ \text{为中性轴条件}`,
    condition: tex`小变形线弹性弯曲，$y,z$ 为形心主轴，忽略轴力。计算时按同一截面、同一点的坐标代入。`,
    example: tex`矩形截面沿 $z$ 宽 $40\,\mathrm{mm}$，沿 $y$ 高 $60\,\mathrm{mm}$，$M_z=480\,\mathrm{N\cdot m}$，$M_y=160\,\mathrm{N\cdot m}$。求最大拉应力及位置。`,
    steps: [
      tex`分别算得 $W_z=40\times60^2/6=24000\,\mathrm{mm^3}$，$W_y=60\times40^2/6=16000\,\mathrm{mm^3}$。`,
      tex`正 $y$、正 $z$ 两侧受拉，交点 $(y,z)=(30,20)\,\mathrm{mm}$ 处两项同号，最大拉应力为 $480000/24000+160000/16000=30\,\mathrm{MPa}$。`,
    ],
    mistake: tex`用合弯矩直接除以矩形截面某一方向的 $W$，会丢掉另一方向的截面抗弯能力信息。`,
    exercise: [
      tex`矩形截面沿 $z$ 宽 $30\,\mathrm{mm}$，沿 $y$ 高 $60\,\mathrm{mm}$，$M_z=270\,\mathrm{N\cdot m}$，$M_y=-180\,\mathrm{N\cdot m}$。求两坐标均为正的角点应力及最大拉应力。`,
      tex`正、正角点为 $-5\,\mathrm{MPa}$。最大拉应力为 $35\,\mathrm{MPa}$，出现在 $(30,-15)\,\mathrm{mm}$。`,
      tex`1. 两轴的截面系数为 $W_z=18000\,\mathrm{mm^3}$、$W_y=9000\,\mathrm{mm^3}$。

2. 在 $(30,15)\,\mathrm{mm}$ 处，$\sigma=270000/18000-180000/9000=-5\,\mathrm{MPa}$。

3. 保持 $y$ 为正并改取 $z=-15\,\mathrm{mm}$，两项均为拉应力，合计 $15+20=35\,\mathrm{MPa}$。`,
    ],
  },
  {
    page: 49,
    id: "axial-force-and-bending",
    title: "拉弯与压弯的边缘正应力",
    summary: "区分均匀的轴向应力和线性变化的弯曲应力，分别检验两侧边缘。",
    body: tex`将偏心轴向力移至形心时，要同时保留大小为 $|N|e$ 的附加力偶。轴力使应力分布整体上移或下移，弯矩则决定分布的斜率。偏心压力靠近的一侧通常压得更重，另一侧可能转为受拉。

若截面上下不对称，用各自的边缘距离求 $W=I_z/|y|$。有独立弯矩时先与移力产生的力偶按方向合成，再计算边缘应力。`,
    formula: tex`\sigma_x(y)=\frac{N}{A}+\frac{M_z y}{I_z}`,
    condition: tex`轴力拉正压负，正 $M_z$ 使正 $y$ 侧受拉。取线弹性小变形模型，忽略压力因侧移产生的附加弯矩。`,
    example: tex`对称截面 $A=2000\,\mathrm{mm^2}$、$W=40000\,\mathrm{mm^3}$。压力 $30\,\mathrm{kN}$ 沿一个主轴方向偏心 $10\,\mathrm{mm}$，求近侧和远侧正应力。`,
    steps: [
      tex`平均压应力为 $-30000/2000=-15\,\mathrm{MPa}$，附加弯矩幅值为 $30000\times10=300000\,\mathrm{N\cdot mm}$。`,
      tex`弯曲边缘应力幅值为 $300000/40000=7.5\,\mathrm{MPa}$。近侧为 $-22.5\,\mathrm{MPa}$，远侧为 $-7.5\,\mathrm{MPa}$，全截面受压。`,
    ],
    mistake: tex`同一轴力作用于整个截面，轴向项在两边应同号。变化的是弯曲项的符号和可能不同的边缘距离。`,
    exercise: [
      tex`某截面面积为 $1500\,\mathrm{mm^2}$，上下缘截面系数分别为 $24000$、$15000\,\mathrm{mm^3}$。形心处受拉力 $30\,\mathrm{kN}$，另有使上缘受压的弯矩 $600\,\mathrm{N\cdot m}$。求上下缘应力，判断是否超过许用拉应力 $55\,\mathrm{MPa}$。`,
      tex`上缘 $-5\,\mathrm{MPa}$，下缘 $60\,\mathrm{MPa}$。下缘拉应力超过许用值。`,
      tex`1. 轴拉正应力为 $30000/1500=20\,\mathrm{MPa}$，弯矩大小为 $600000\,\mathrm{N\cdot mm}$。

2. 上缘的弯曲项取负，$\sigma_{\mathrm{top}}=20-600000/24000=-5\,\mathrm{MPa}$。

3. 下缘取自身的截面系数，$\sigma_{\mathrm{bottom}}=20+600000/15000=60\,\mathrm{MPa}$，比许用拉应力大 $5\,\mathrm{MPa}$。`,
    ],
  },
  {
    page: 50,
    id: "no-tension-core",
    title: "偏心压力下的无拉应力范围与许可载荷",
    summary: "远侧边缘限定偏心距，近侧边缘的压应力限定载荷大小。",
    body: tex`对只承受一个偏心压力 $P>0$ 的短柱，远侧边缘的应力为 $-P/A+Pe/W_{\rm far}$。要求该处不受拉，两项都含 $P$，约去之后只剩截面几何量与偏心距的关系。

偏心距符合要求后，再用近侧的最大压应力计算许可压力。对于对称截面，当远侧恰好为零时，近侧压应力幅值恰为平均值的两倍，可用来检查结果。`,
    formula: tex`e\le\frac{W_{\rm far}}{A},\qquad [P]=\frac{[\sigma_c]}{1/A+e/W_{\rm near}}`,
    condition: tex`单向偏心，$e$ 为非负距离，截面仍整体参与受力。若有独立外偶、自重或明显二阶效应，需重新列出总应力条件。`,
    example: tex`矩形短柱宽 $80\,\mathrm{mm}$、高 $120\,\mathrm{mm}$，沿高度偏心 $15\,\mathrm{mm}$。要求无拉应力且许用压应力为 $14\,\mathrm{MPa}$，求许可压力。`,
    steps: [
      tex`矩形 $W/A=h/6=20\,\mathrm{mm}$，给定偏心距为 $15\,\mathrm{mm}$，满足无拉应力条件。`,
      tex`面积 $A=9600\,\mathrm{mm^2}$。近侧压应力幅值为 $(P/A)(1+6e/h)=1.75P/A$，故 $[P]=14\times9600/1.75=76800\,\mathrm N=76.8\,\mathrm{kN}$。`,
    ],
    mistake: tex`偏心距越界时，仅减小非零压力会同比缩小拉、压两项，无法改变远侧应力的正负。`,
    exercise: [
      tex`实心圆短柱直径 $80\,\mathrm{mm}$，仅受偏心压力。偏心距 $12\,\mathrm{mm}$ 时能否全截面无拉应力？改为 $10\,\mathrm{mm}$ 后，若许用压应力为 $12\,\mathrm{MPa}$，求许可压力。`,
      tex`偏心 $12\,\mathrm{mm}$ 时不能满足。改为 $10\,\mathrm{mm}$ 后，$[P]=9.6\pi\,\mathrm{kN}\approx30.2\,\mathrm{kN}$。`,
      tex`1. 用 $W=\pi d^3/32$ 和 $A=\pi d^2/4$ 得 $W/A=d/8=10\,\mathrm{mm}$。初始偏心距超出边界。

2. 改为 $10\,\mathrm{mm}$ 后远侧应力为零，近侧压应力幅值为 $2P/A$。

3. 由 $2P/A\le12\,\mathrm{MPa}$ 得 $[P]=12\times1600\pi/2=9600\pi\,\mathrm N$。`,
    ],
  },
  {
    page: 51,
    id: "combined-torsion-strength",
    title: "圆轴拉扭、弯扭组合的危险点",
    summary: "逐截面配对弯矩和扭矩，在同一外缘点计算相当应力。",
    body: tex`圆轴的扭转切应力随半径增大，在外缘最大。拉扭组合时形心拉力产生均匀的 $\sigma=N/A$。弯扭组合时先将两个垂直平面内的弯矩合成为 $M=\sqrt{M_y^2+M_z^2}$，再找弯曲正应力幅值 $M/W$ 最大的外缘点。

该点同时有切应力幅值 $|T|/W_p$。对圆形或同心圆环截面，$W_p=2W$。比较不同截面时，各处必须使用当地的内力和截面系数。`,
    formula: tex`\sigma_{r3}=\sqrt{\sigma^2+4\tau^2},\qquad \sigma_{r4}=\sqrt{\sigma^2+3\tau^2}`,
    condition: tex`适用于一点仅有一项正应力及配对切应力的状态。圆轴例题按静载下的名义应力计算，忽略横向剪力和局部应力集中。`,
    example: tex`某圆轴截面的弯矩分量为 $300$、$400\,\mathrm{N\cdot m}$，扭矩为 $375\,\mathrm{N\cdot m}$，抗弯截面系数为 $5000\,\mathrm{mm^3}$。按第三理论求最大相当应力。`,
    steps: [
      tex`合弯矩 $M=500\,\mathrm{N\cdot m}$，取外缘弯曲应力幅值 $500000/5000=100\,\mathrm{MPa}$。`,
      tex`该点切应力幅值为 $375000/(2\times5000)=37.5\,\mathrm{MPa}$，故 $\sigma_{r3}=\sqrt{100^2+4\times37.5^2}=125\,\mathrm{MPa}$。`,
    ],
    mistake: tex`不能把弯曲正应力和扭转切应力直接相加。两者方向不同，应按指定强度理论组合。`,
    exercise: [
      tex`实心圆杆直径 $20\,\mathrm{mm}$，受形心拉力 $3\pi\,\mathrm{kN}$ 和扭矩 $20\pi\,\mathrm{N\cdot m}$。按第四理论求最大相当应力，与给定的 $75\,\mathrm{MPa}$ 许用值比较。`,
      tex`$\sigma_{r4}=10\sqrt{57}\,\mathrm{MPa}\approx75.5\,\mathrm{MPa}$，略超许用值。`,
      tex`1. 面积为 $100\pi\,\mathrm{mm^2}$，轴向正应力为 $3000\pi/(100\pi)=30\,\mathrm{MPa}$。

2. 抗扭截面系数 $W_p=\pi d^3/16=500\pi\,\mathrm{mm^3}$，外缘切应力幅值为 $20000\pi/(500\pi)=40\,\mathrm{MPa}$。

3. 第四理论给出 $\sqrt{30^2+3\times40^2}=\sqrt{5700}\,\mathrm{MPa}$。因 $5700>75^2$，该杆未通过校核。`,
    ],
  },
  {
    page: 52,
    id: "pinned-column-buckling",
    title: "两端铰支压杆的临界压力",
    summary: "从微小侧弯的平衡方程和端点条件，求允许出现非零挠曲形状的最小压力。",
    body: tex`直杆受轴向压力时，即使直线形状满足平衡，也要考察轻微侧移后能否恢复。压力对已侧移的截面产生附加弯矩，弯曲刚度提供恢复作用。两者相抵时，杆可能在没有横向外力的情况下保持微小弯曲。

两铰端横向位移为零。令 $k=\sqrt{P/(EI)}$，满足左端条件的挠曲线可写为 $v=C\sin(kx)$。若要 $C$ 非零且右端位移为零，就需 $kL=n\pi$。第一阶形状只有半个正弦波，对应最小临界压力。`,
    formula: tex`EI v''+Pv=0,\quad v(0)=v(L)=0,\quad P_{\rm cr}=\frac{\pi^2EI}{L^2}`,
    condition: tex`初始笔直、等截面、两端铰支的中心受压细长杆。弹性模量 $E$ 与弯曲惯性矩 $I$ 为常数，屈曲发生在线弹性范围内。`,
    example: tex`理想两铰压杆长 $2\,\mathrm m$，控制平面的 $EI=16\,\mathrm{kN\cdot m^2}$。求第一临界压力，判断轴压力为 $30\,\mathrm{kN}$ 时直线平衡是否稳定。`,
    steps: [
      tex`取第一阶 $kL=\pi$，临界压力为 $\pi^2\times16/2^2=4\pi^2\,\mathrm{kN}\approx39.48\,\mathrm{kN}$。`,
      tex`实际压力小于第一临界值，在理想模型中移除微扰后有恢复直线的趋势。是否满足规定安全系数还需另行比较。`,
    ],
    mistake: tex`端点位移为零不代表端部转角也为零。给铰支端额外施加零转角条件会改变屈曲模型。`,
    exercise: [
      tex`两铰细长杆长 $3\,\mathrm m$，$EI=18\,\mathrm{kN\cdot m^2}$。求前两阶屈曲载荷，并判断 $20\,\mathrm{kN}$ 的中心压力下原直线平衡是否稳定。`,
      tex`前两阶分别为 $2\pi^2$、$8\pi^2\,\mathrm{kN}$，原直线平衡已不稳定。`,
      tex`1. 由 $kL=n\pi$ 得 $P_n=n^2\pi^2EI/L^2$，其中 $n$ 为正整数。

2. 第一阶为 $2\pi^2\approx19.74\,\mathrm{kN}$，第二阶为第一阶的四倍，约 $78.96\,\mathrm{kN}$。

3. $20\,\mathrm{kN}$ 已超过第一阶临界值。即使未达到第二阶临界值，直线形状仍会对第一阶扰动失稳。`,
    ],
  },
  {
    page: 53,
    id: "effective-length-slenderness",
    title: "计算长度、柔度与屈曲方向",
    summary: "在两个弯曲平面分别确定支承条件，用柔度比较哪个方向先失稳。",
    body: tex`将某一平面内的杆端约束折算成等效两铰杆，得到计算长度 $L_{\rm eff}=\mu L$。常见理想边界中，两铰、两端固定、一端固定另一端自由对应的 $\mu$ 分别为 $1$、$0.5$、$2$。这里 $\mu$ 表示长度系数。

若杆轴沿 $x$，向 $y$ 侧弯时截面绕 $z$ 轴转动，应配用 $I_z$。两个平面的约束可能不同，即使某一轴的惯性矩较大，若该方向计算长度更长，仍可能先屈曲。`,
    formula: tex`i=\sqrt{\frac{I}{A}},\qquad \lambda=\frac{\mu L}{i},\qquad \sigma_{\rm cr}=\frac{\pi^2E}{\lambda^2}`,
    condition: tex`对同一等截面压杆比较各方向柔度，$L$ 与 $i$ 统一长度单位。临界应力的欧拉表达式只在弹性屈曲区成立。`,
    example: tex`长 $3\,\mathrm m$ 的压杆绕 $z$ 轴弯曲时两端固定，$i_z=15\,\mathrm{mm}$。绕 $y$ 轴弯曲时两端铰支，$i_y=25\,\mathrm{mm}$。已知两向均属大柔度，哪一轴控制？`,
    steps: [
      tex`绕 $z$ 轴的柔度为 $0.5\times3000/15=100$。绕 $y$ 轴的柔度为 $3000/25=120$。`,
      tex`因 $\sigma_{\rm cr}$ 与柔度平方成反比，绕 $y$ 轴弯曲先达到临界状态，尽管 $i_y$ 较大。`,
    ],
    mistake: tex`侧移方向与弯曲轴相互垂直。核对支承时要问它限制了哪个方向的位移，再选对应的惯性矩。`,
    exercise: [
      tex`某杆长 $2.4\,\mathrm m$，$E=200\,\mathrm{GPa}$。绕 $z$ 轴弯曲时 $\mu_z=2$、$i_z=24\,\mathrm{mm}$，绕 $y$ 轴弯曲时 $\mu_y=1$、$i_y=15\,\mathrm{mm}$。两向均可用欧拉公式，求控制方向和临界应力。`,
      tex`绕 $z$ 轴弯曲控制，临界应力约 $49.35\,\mathrm{MPa}$。`,
      tex`1. 长度统一为毫米，$\lambda_z=2\times2400/24=200$，$\lambda_y=2400/15=160$。

2. 取较大柔度 $200$，代入得 $\sigma_{\rm cr}=\pi^2\times200000/200^2\approx49.35\,\mathrm{MPa}$。

3. 另一方向的临界应力约为 $77.11\,\mathrm{MPa}$，高于控制值。`,
    ],
  },
  {
    page: 54,
    id: "buckling-regimes",
    title: "按柔度选择临界应力公式",
    summary: "用材料比例极限确定欧拉公式的适用下界，再判断是否需要经验关系。",
    body: tex`把一根压杆逐渐缩短，欧拉公式会给出越来越高的临界应力。当这个数值超过材料的比例极限 $\sigma_p$ 时，常量 $E$ 已不能描述整个加载过程。令欧拉应力刚好达到比例极限，即可求得大柔度的下界。

低于这条界线时，若属于中柔度，应查题目给出的材料经验式和有效范围。很短的杆通常改验受压强度。更换材料、直径或支承后，都应重新判断区间。`,
    formula: tex`\lambda_p=\pi\sqrt{\frac{E}{\sigma_p}},\qquad \lambda\ge\lambda_p\ \Longrightarrow\ \sigma_{\rm cr}=\frac{\pi^2 E}{\lambda^2}`,
    condition: tex`$E$ 与 $\sigma_p$ 采用相同单位。这里按材料比例极限划分弹性屈曲区，其他区间的界限与经验系数应由同一材料数据给出。`,
    example: tex`材料 $E=200\,\mathrm{GPa}$，$\sigma_p=200\,\mathrm{MPa}$。某中心受压杆柔度为 $120$，求临界应力。`,
    steps: [
      tex`材料的大柔度界限为 $\lambda_p=\pi\sqrt{200000/200}\approx99.35$，给定柔度 $120$ 高于此值。`,
      tex`采用欧拉公式得 $\sigma_{\rm cr}=\pi^2\times200000/120^2\approx137.08\,\mathrm{MPa}$，确实低于比例极限。`,
    ],
    mistake: tex`屈服极限与比例极限描述不同的材料性质。若题目已经提供比例极限，就用它判断欧拉公式能否成立。`,
    exercise: [
      tex`某教学模型给定 $E=200\,\mathrm{GPa}$、$\sigma_p=200\,\mathrm{MPa}$。当 $50\le\lambda<\lambda_p$ 时，经验式为 $\sigma_{\rm cr}=(320-1.2\lambda)\,\mathrm{MPa}$。求柔度为 $70$、面积为 $500\,\mathrm{mm^2}$ 的杆的临界压力。`,
      tex`$\sigma_{\rm cr}=236\,\mathrm{MPa}$，$P_{\rm cr}=118\,\mathrm{kN}$。`,
      tex`1. 计算上界 $\lambda_p=\pi\sqrt{200000/200}\approx99.35$，得 $50\le70<99.35$。

2. 使用题设中柔度关系，$\sigma_{\rm cr}=320-1.2\times70=236\,\mathrm{MPa}$。

3. 由 $1\,\mathrm{MPa}=1\,\mathrm{N/mm^2}$，临界压力为 $236\times500=118000\,\mathrm N$。`,
    ],
  },
  {
    page: 55,
    id: "buckling-safety-factor",
    title: "稳定安全系数与结构许可外载",
    summary: "先求外载与杆内压力的比例，再从各杆稳定限值反推结构可承受的外载。",
    body: tex`压杆位于机构或桁架内时，外载通常只通过某个力臂或杆件方向传给它。先隔离节点或刚杆，用平衡方程求实际压力 $N$。仅对受压构件继续检查屈曲，实际稳定安全系数是临界力与当前压力的比值。

若稳定余量不足，可在控制平面内加侧向支撑，或增大相应弯曲轴的惯性矩。改变截面后应重新计算柔度和临界力，同时检查另一个平面是否转为控制方向。`,
    formula: tex`\begin{gathered}n=\frac{P_{\rm cr}}{N}\ge n_s\\ N=kP\quad\Longrightarrow\quad P\le\frac{P_{\rm cr}}{k n_s}\end{gathered}`,
    condition: tex`$P$ 表示外载，$N$ 为压杆内力的正大小，$n_s$ 为规定稳定安全系数。第二行以 $k>0$ 且无其他恒定载荷为前提。`,
    example: tex`水平刚杆 $AD$ 的左端 $A$ 为固定铰支座。竖直压杆 $BC$ 的上端在 $B$ 处与刚杆铰接，下端在 $C$ 处与地基铰接。已知 $AB=2\,\mathrm m$、$AD=3\,\mathrm m$，右端 $D$ 受竖直向下载荷 $P$。忽略自重，压杆临界力为 $90\,\mathrm{kN}$，$n_s=2.5$。仅按稳定性求许可外载。`,
    steps: [
      tex`压杆 $BC$ 两端铰接，忽略自重时是二力杆。铰接允许相对转动，不传递弯矩。图中 $N$ 表示压杆对刚杆的作用力，沿 $BC$ 竖直向上。`,
      tex`隔离刚杆 $AD$，绕 $A$ 点取矩得 $N\cdot AB=P\cdot AD$，即 $2N=3P$，故 $N=1.5P$。`,
      tex`压杆允许承受 $90/2.5=36\,\mathrm{kN}$，换算为外载得到 $[P]=36/1.5=24\,\mathrm{kN}$。`,
    ],
    mistake: tex`用外载直接除临界力，既忽略了结构传力关系，也把安全系数的分子和分母颠倒了。`,
    exercise: [
      tex`两压杆的实际压力分别为 $0.8P$、$1.2P$，临界力分别为 $80$、$60\,\mathrm{kN}$，规定稳定安全系数均为 $2$。另有连接件限制外载不超过 $28\,\mathrm{kN}$。求许可外载，并核查两杆实际安全系数。`,
      tex`许可外载为 $25\,\mathrm{kN}$，由第二杆稳定性控制。两杆实际安全系数分别为 $4$ 和 $2$。`,
      tex`1. 第一杆给出 $P\le80/(2\times0.8)=50\,\mathrm{kN}$。第二杆给出 $P\le60/(2\times1.2)=25\,\mathrm{kN}$。

2. 与连接件限值比较，取三个上限中的最小值 $25\,\mathrm{kN}$。

3. 两杆此时分别承受 $20$、$30\,\mathrm{kN}$ 的压力，安全系数为 $80/20=4$ 和 $60/30=2$。`,
    ],
  },
  {
    page: 56,
    id: "first-moment-centroid",
    title: "面积静矩与组合截面的形心",
    summary: "选定一组公共参考轴，用有向距离计算静矩，再用净面积求形心。",
    body: tex`一小块面积对参考轴的静矩等于面积乘它到轴的有向距离。对 $z$ 轴求静矩时，距离沿 $y$ 方向量取，所以 $S_z$ 决定的是形心的 $y$ 坐标。若参考轴通过形心，整个截面对该轴的静矩为零。

分块时可以把实心轮廓拆成几块互不重叠的图形，也可以从完整轮廓中扣除孔洞。后一种方法中，孔洞取负面积，其形心坐标仍然由同一组参考轴确定。`,
    formula: tex`S_z=\sum_i A_i y_i,\qquad y_C=\frac{S_z}{\sum_i A_i},\qquad z_C=\frac{\sum_i A_i z_i}{\sum_i A_i}`,
    condition: tex`求平面面积的几何形心。各项均相对同一参考轴，净面积应大于零。静矩单位为长度的三次方。`,
    example: tex`一块宽 $100\,\mathrm{mm}$、厚 $10\,\mathrm{mm}$ 的水平底板上，居中竖立宽 $20\,\mathrm{mm}$、高 $50\,\mathrm{mm}$ 的腹板。两块不重叠，求组合形心距底面的高度。`,
    steps: [
      tex`以底面为基准向上量，两块面积均为 $1000\,\mathrm{mm^2}$，各自形心高度为 $5\,\mathrm{mm}$ 和 $10+25=35\,\mathrm{mm}$。`,
      tex`静矩为 $1000\times5+1000\times35=40000\,\mathrm{mm^3}$。除以总面积得 $y_C=20\,\mathrm{mm}$。`,
    ],
    mistake: tex`截面有孔时，若同时给孔面积和形心坐标添加人为的负号，就会把本应扣除的静矩加回来。`,
    exercise: [
      tex`矩形板沿水平方向宽 $80\,\mathrm{mm}$，竖向高 $100\,\mathrm{mm}$。挖去边长 $20\,\mathrm{mm}$ 的正方形孔，孔心位于竖向对称线上，距底边 $75\,\mathrm{mm}$。求剩余截面形心到底边和左边的距离。`,
      tex`形心距底边约 $48.68\,\mathrm{mm}$，距左边 $40\,\mathrm{mm}$。`,
      tex`1. 外轮廓面积为 $8000\,\mathrm{mm^2}$，扣除孔面积 $400\,\mathrm{mm^2}$ 后净面积为 $7600\,\mathrm{mm^2}$。

2. 对底边的净静矩为 $8000\times50-400\times75=370000\,\mathrm{mm^3}$。形心高度为 $370000/7600\approx48.68\,\mathrm{mm}$。

3. 孔没有破坏左右对称性，故形心仍在距左边 $40\,\mathrm{mm}$ 的竖线上。`,
    ],
  },
  {
    page: 57,
    id: "section-inertia-radius",
    title: "截面二次矩、惯性积与惯性半径",
    summary: "用面积到轴的平方距离衡量分布，区分轴惯性矩、极惯性矩和惯性半径。",
    body: tex`把一小块材料移到距某轴两倍远的位置，它对该轴惯性矩的贡献增至原来的四倍。这解释了为什么相同用料下，截面高度的改变会明显影响抗弯刚度。轴惯性矩除以面积再开平方，得到具有长度单位的惯性半径。

两个正交轴交点处的极惯性矩等于两轴惯性矩之和。惯性积 $I_{yz}=\int_A yz\,\mathrm dA$ 可正可负。若其中一条轴是对称轴，镜像微元的贡献抵消，惯性积为零。`,
    formula: tex`I_z=\int_A y^2\,\mathrm dA,\quad I_y=\int_A z^2\,\mathrm dA,\quad I_p=I_y+I_z,\quad i_z=\sqrt{I_z/A}`,
    condition: tex`$y,z$ 轴正交，极点为两轴交点。求压杆柔度时应使用对应形心弯曲轴的惯性半径。非圆截面的扭转刚度一般不能直接由极惯性矩确定。`,
    example: tex`矩形截面宽 $30\,\mathrm{mm}$、高 $60\,\mathrm{mm}$，$z$ 轴为水平形心轴。求 $I_z$、$i_z$ 和形心极惯性矩。`,
    steps: [
      tex`面积 $A=1800\,\mathrm{mm^2}$，$I_z=30\times60^3/12=540000\,\mathrm{mm^4}$。`,
      tex`惯性半径 $i_z=\sqrt{540000/1800}\approx17.32\,\mathrm{mm}$。`,
      tex`另一个形心轴的 $I_y=60\times30^3/12=135000\,\mathrm{mm^4}$。相加得 $I_p=675000\,\mathrm{mm^4}$。`,
    ],
    mistake: tex`惯性半径 $i=\sqrt{I/A}$ 是长度，抗弯截面系数 $W=I/c$ 是长度的三次方，不能交换用于柔度和弯曲应力计算。`,
    exercise: [
      tex`同心圆管的外径为 $40\,\mathrm{mm}$、内径为 $24\,\mathrm{mm}$。求截面对任一直径轴的惯性半径和对圆心的极惯性矩。`,
      tex`$i=\sqrt{136}\,\mathrm{mm}\approx11.66\,\mathrm{mm}$，$I_p=69632\pi\,\mathrm{mm^4}$。`,
      tex`1. 以外圆减内圆得到 $A=\pi(40^2-24^2)/4=256\pi\,\mathrm{mm^2}$。

2. 对任一直径轴，$I=\pi(40^4-24^4)/64=34816\pi\,\mathrm{mm^4}$，故 $i=\sqrt{I/A}=\sqrt{136}\,\mathrm{mm}$。

3. 由圆环的轴对称性，两条正交直径轴的惯性矩相等，所以 $I_p=2I=69632\pi\,\mathrm{mm^4}$。`,
    ],
  },
  {
    page: 58,
    id: "parallel-axis-tee",
    title: "平行移轴与 T 形截面的惯性矩",
    summary: "先求整截面形心，再把翼缘、腹板的惯性矩分别移到同一条形心轴。",
    body: tex`若目标轴与某块图形的形心轴平行，把微元到目标轴的距离写成 $y'+a$。展开平方后，交叉项含有该块对自身形心轴的静矩，积分为零。于是平移距离带来的增量为 $Aa^2$。

计算 T 形截面时，可保留完整翼缘，腹板仅取翼缘以下的净高。分别记录两块面积和形心，再求组合形心。两块到目标轴的距离方向相反，但移轴增量都为正。`,
    formula: tex`\bar y=\frac{\sum_i A_i y_i}{\sum_i A_i},\qquad I_z=\sum_i\left[I_{z_{Ci}}+A_i(y_i-\bar y)^2\right]`,
    condition: tex`各块起算轴通过各自形心，并与目标轴平行。扣孔时同时减去孔的自身惯性矩和移轴增量。`,
    example: tex`T 形截面顶部翼缘宽 $60\,\mathrm{mm}$、厚 $10\,\mathrm{mm}$，下方腹板宽 $10\,\mathrm{mm}$、净高 $60\,\mathrm{mm}$。求组合截面对水平形心轴的惯性矩。`,
    steps: [
      tex`从顶面向下量，两块各有 $600\,\mathrm{mm^2}$，形心深度分别为 $5$、$40\,\mathrm{mm}$，故 $\bar y=22.5\,\mathrm{mm}$。`,
      tex`两块自身惯性矩之和为 $60\times10^3/12+10\times60^3/12=185000\,\mathrm{mm^4}$。`,
      tex`两块都需移轴 $17.5\,\mathrm{mm}$。总惯性矩 $I_z=185000+2\times600\times17.5^2=552500\,\mathrm{mm^4}$。`,
    ],
    mistake: tex`用截面总高作为腹板净高会重复计入翼缘交叠区。两条平行偏轴之间也不能直接套用 $Aa^2$。`,
    exercise: [
      tex`T 形截面的顶翼缘宽 $60\,\mathrm{mm}$、厚 $12\,\mathrm{mm}$，下方居中的腹板宽 $20\,\mathrm{mm}$、净高 $36\,\mathrm{mm}$。求水平形心轴位置、惯性矩及上下缘抗弯截面系数。`,
      tex`形心距顶面 $18\,\mathrm{mm}$，$I_z=293760\,\mathrm{mm^4}$，$W_{\rm top}=16320\,\mathrm{mm^3}$，$W_{\rm bottom}=9792\,\mathrm{mm^3}$。`,
      tex`1. 两块面积均为 $720\,\mathrm{mm^2}$，形心距顶面分别为 $6$ 和 $30\,\mathrm{mm}$，故组合形心深度为 $18\,\mathrm{mm}$。

2. 自身惯性矩分别为 $60\times12^3/12=8640$、$20\times36^3/12=77760$，单位为 $\mathrm{mm^4}$。两块均移轴 $12\,\mathrm{mm}$，故 $I_z=8640+77760+2\times720\times12^2=293760\,\mathrm{mm^4}$。

3. 上下缘距离分别为 $18$ 和 $48-18=30\,\mathrm{mm}$。以 $I_z$ 分别除以这两个距离，得到 $16320$ 与 $9792\,\mathrm{mm^3}$。`,
    ],
  },
  {
    page: 59,
    id: "steel-section-tables",
    title: "型钢表的轴线识别与单位换算",
    summary: "核对截面朝向、型号和表头，从对应列提取弯曲或稳定计算所需的几何量。",
    body: tex`拿到型钢表，先把题图中的截面按实际方向摆好，在表头小图上找到对应弯曲轴。工字钢要核对型号后缀，槽钢要注意开口方向，角钢还需区分几何边线与主轴。截面旋转后，应重新识别受弯方向。

弯曲正应力用截面系数 $W$，弯曲刚度用惯性矩 $I$，压杆柔度用惯性半径 $i$。若几何量以厘米为长度基准，换成毫米时长度的每一次幂都引入一个因子 $10$。`,
    formula: tex`W=\frac{I}{c},\qquad i=\sqrt{\frac{I}{A}},\qquad 1\,\mathrm{cm}^{n}=10^{n}\,\mathrm{mm}^{n}`,
    condition: tex`$I$、$W$ 和边缘距离 $c$ 必须对应同一截面和同一轴。以下均为练习设定的示意表值，不对应指定型钢型号。`,
    example: tex`某示意表行给出水平形心轴的 $I=1800\,\mathrm{cm^4}$，最远边缘距该轴 $90\,\mathrm{mm}$。仅受绕此轴的弯矩 $24\,\mathrm{kN\cdot m}$，求最大弯曲正应力幅值。`,
    steps: [
      tex`换算 $I=1800\times10^4=1.8\times10^7\,\mathrm{mm^4}$，所以 $W=I/90=2.0\times10^5\,\mathrm{mm^3}$。`,
      tex`弯矩换为 $24\times10^6\,\mathrm{N\cdot mm}$，最大应力幅值为 $M/W=120\,\mathrm{MPa}$。`,
    ],
    mistake: tex`表列每米质量的单位为 $\mathrm{kg/m}$，若要把它计入梁的自重荷载，还要乘重力加速度才能得到 $\mathrm{N/m}$。`,
    exercise: [
      tex`某示意型钢表同一行给出 $A=20\,\mathrm{cm^2}$，强轴和弱轴惯性矩分别为 $720$、$180\,\mathrm{cm^4}$。两方向计算长度均为 $3.6\,\mathrm m$，求两个方向的柔度，并判断控制轴。`,
      tex`强轴柔度为 $60$，弱轴柔度为 $120$。按柔度比较，绕弱轴弯曲控制。`,
      tex`1. 用同一行面积分别求惯性半径。强轴 $i_1=\sqrt{720/20}=6\,\mathrm{cm}$，弱轴 $i_2=\sqrt{180/20}=3\,\mathrm{cm}$。

2. 计算长度为 $360\,\mathrm{cm}$，故 $\lambda_1=360/6=60$，$\lambda_2=360/3=120$。

3. 弱轴柔度较大。若继续求临界应力，还需取得该材料的柔度分界及相应公式。`,
    ],
  },
] satisfies LessonDraft[];
