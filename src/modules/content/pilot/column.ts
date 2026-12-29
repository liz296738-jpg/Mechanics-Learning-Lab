import type { Question } from "../schema";

const tex = String.raw;
const pinned = "pinned-column-buckling";
const length = "effective-length-slenderness";
const regime = "buckling-regimes";
const safety = "buckling-safety-factor";
const base = { version: 1, aiAssisted: true, source: "原创专项 · 压杆稳定" };

export const columnQuestions: Question[] = [
  {
    ...base,
    id: "pilot-column-01",
    topicIds: [pinned],
    type: "single",
    difficulty: "easy",
    score: 3,
    stem: tex`甲、乙均为同种材料制成的实心圆截面两铰细长杆，中心受压，均在弹性范围内屈曲。甲杆长 $L$、直径 $d$，乙杆长 $2L$、直径 $2d$。乙杆第一临界压力是甲杆的多少倍？`,
    options: ["1 倍", "2 倍", "4 倍", "16 倍"],
    answer: ["C"],
    explanation: tex`1. 两杆支承相同。实心圆截面的形心惯性矩 $I=\pi d^4/64$，故 $I_\text{乙}/I_\text{甲}=2^4=16$。

2. 将两杆代入 $P_{\rm cr}=\pi^2EI/L^2$ 取比值，得到 $16/2^2=4$，选 C。

**易错点**　惯性矩随直径的四次方变化，还要计入长度加倍使临界力降为原来的四分之一。`,
  },
  {
    ...base,
    id: "pilot-column-02",
    topicIds: [pinned],
    type: "multiple",
    difficulty: "easy",
    score: 4,
    stem: tex`图示理想两端铰支的等截面细长直杆在中心压力下发生弹性屈曲。令 $x$ 从下铰 A 沿杆轴量起，$v$ 为所示平面内的侧移。关于第一阶非零屈曲模态，哪些说法正确？`,
    options: [
      tex`杆中点的侧移绝对值最大`,
      tex`两铰端的转角均为零`,
      tex`可写成 $v=C\sin(\pi x/L)$，$C\ne 0$`,
      tex`在杆中点存在侧移为零的节点`,
    ],
    answer: ["A", "C"],
    explanation: tex`1. 两铰限制端部横移，故 $v(0)=v(L)=0$。由 $EI v''+Pv=0$ 得到非零解需满足 $\sqrt{P/(EI)}L=n\pi$，其中 $n$ 为正整数。

2. 第一阶取 $n=1$，侧移为半个正弦波。$x=L/2$ 处 $|v|=|C|$，内部无零点。

3. 端部斜率分别为 $C\pi/L$ 与 $-C\pi/L$，端部可转动。选 A、C。

**易错点**　铰支限制横移但允许转角。中点出现零侧移节点是第二阶模态的特征之一。`,
  },
  {
    ...base,
    id: "pilot-column-03",
    topicIds: [length],
    type: "single",
    difficulty: "medium",
    score: 4,
    stem: tex`等截面长直杆下端固定，上端自由，长 $2\,\mathrm m$。自由端承受沿原轴线方向的竖直中心压力，力的方向不随杆端转动。已知 $E=200\,\mathrm{GPa}$，最小截面惯性矩 $I_{\min}=8.0\times10^5\,\mathrm{mm^4}$，可用欧拉公式。求第一临界压力。`,
    options: [
      tex`$24.67\,\mathrm{kN}$`,
      tex`$98.70\,\mathrm{kN}$`,
      tex`$197.39\,\mathrm{kN}$`,
      tex`$394.78\,\mathrm{kN}$`,
    ],
    answer: ["B"],
    explanation: tex`1. 固定端约束转角与侧移，自由端可转动、侧移。取 $\mu=2$，计算长度 $L_{\rm eff}=4000\,\mathrm{mm}$。

2. 换算 $E=2.0\times10^5\,\mathrm{N/mm^2}$，于是
$$
P_{\rm cr}=\frac{\pi^2\times2.0\times10^5\times8.0\times10^5}{4000^2}\,\mathrm N
\approx98.70\,\mathrm{kN}.
$$

3. 与同长两铰杆相比，计算长度加倍，临界力为其四分之一。选 B。

**易错点**　使用计算长度时应将 $\mu L$ 整体平方。`,
  },
  {
    ...base,
    id: "pilot-column-04",
    topicIds: [length, pinned],
    type: "calculation",
    difficulty: "medium",
    score: 8,
    stem: tex`长 $1.8\,\mathrm m$ 的两铰等截面直杆沿 $x$ 轴中心受压，两个主平面内均可用欧拉公式。矩形截面沿 $y$ 向宽 $30\,\mathrm{mm}$，沿 $z$ 向高 $60\,\mathrm{mm}$，$E=200\,\mathrm{GPa}$。求两个主惯性矩，判断首先侧弯的方向并求临界压力。`,
    options: [],
    answer: [
      tex`$I_y=5.40\times10^5\,\mathrm{mm^4}$，$I_z=1.35\times10^5\,\mathrm{mm^4}$。先绕 $z$ 轴弯曲，沿 $y$ 向侧移，$P_{\rm cr}\approx82.25\,\mathrm{kN}$。`,
    ],
    explanation: tex`1. 取垂直于所求轴的尺寸作三次方。以 $\mathrm{mm^4}$ 计，$I_y=30\times60^3/12=540000$，$I_z=60\times30^3/12=135000$。

2. 两个主平面内计算长度均为 $1800\,\mathrm{mm}$。绕 $z$ 轴弯曲刚度较小，先在 $xy$ 平面内侧弯。

3. 用 $E=200000\,\mathrm{N/mm^2}$ 计算，$P_{\rm cr}=\pi^2 E I_z/1800^2\approx82247\,\mathrm N$。另一平面的临界压力为该值的四倍。

**易错点**　侧移沿 $y$ 向，截面绕 $z$ 轴转动，此时用 $I_z$。`,
  },
  {
    ...base,
    id: "pilot-column-05",
    topicIds: [regime, length],
    type: "calculation",
    difficulty: "medium",
    score: 8,
    stem: tex`两端铰支实心圆杆长 $800\,\mathrm{mm}$、直径 $40\,\mathrm{mm}$，中心受压。材料 $E=200\,\mathrm{GPa}$，比例极限 $\sigma_p=200\,\mathrm{MPa}$。设 $\lambda_p=\pi\sqrt{E/\sigma_p}$。当 $\lambda\ge\lambda_p$ 时用欧拉公式，当 $50\le\lambda<\lambda_p$ 时按题设经验式 $\sigma_{\rm cr}=(314-1.14\lambda)\,\mathrm{MPa}$。求柔度、临界应力和临界压力。`,
    options: [],
    answer: [
      tex`$\lambda=80$，$\sigma_{\rm cr}=222.8\,\mathrm{MPa}$，$P_{\rm cr}\approx279.98\,\mathrm{kN}$。`,
    ],
    explanation: tex`1. 实心圆的惯性半径为 $i=\sqrt{I/A}=d/4=10\,\mathrm{mm}$。两端铰支，$\lambda=L/i=80$。

2. 用相同应力单位计算，$\lambda_p=\pi\sqrt{200000/200}\approx99.35$。柔度 $80$ 落在经验式区间，故 $\sigma_{\rm cr}=314-1.14\times80=222.8\,\mathrm{MPa}$。

3. 取 $A=\pi d^2/4=400\pi\,\mathrm{mm^2}$，则 $P_{\rm cr}=222.8\times400\pi\,\mathrm N\approx279.98\,\mathrm{kN}$。

**易错点**　若误用欧拉公式会得到约 $308.43\,\mathrm{MPa}$，高于比例极限，违背弹性屈曲的前提。`,
  },
  {
    ...base,
    id: "pilot-column-06",
    topicIds: [safety, pinned],
    type: "calculation",
    difficulty: "medium",
    score: 9,
    stem: tex`两根相同的细长直杆在顶点 C 铰接，底端分别铰接于同高的 A、B。C 在 AB 的中垂线上，高 $1.6\,\mathrm m$，半跨 $1.2\,\mathrm m$，承受竖直向下的力 $P$。节点有平面外约束，忽略自重及整体失稳。单杆按两铰弹性屈曲计算，$E=200\,\mathrm{GPa}$，$I_{\min}=2.0\times10^5\,\mathrm{mm^4}$，规定稳定安全系数 $n_s=2.5$。求杆内压力与 $P$ 的关系及许可外载。`,
    options: [],
    answer: [tex`两杆压力均为 $N=5P/8$，许可外载 $[P]\approx63.17\,\mathrm{kN}$。`],
    explanation: tex`1. 杆长 $L=\sqrt{1.2^2+1.6^2}=2\,\mathrm m$。两杆受压，竖向分力之和为 $2N(1.6/2)=P$，故 $N=5P/8$。

2. 单杆临界压力为 $\pi^2\times200000\times200000/2000^2\,\mathrm N\approx98.70\,\mathrm{kN}$。

3. 每杆允许承受 $98.70/2.5\approx39.48\,\mathrm{kN}$。换回节点外载，$[P]=(8/5)\times(10\pi^2/2.5)\,\mathrm{kN}\approx63.17\,\mathrm{kN}$。

**易错点**　每根杆分担一半竖向载荷，杆内轴向压力还要除以方向余弦 $1.6/2$。`,
  },
  {
    ...base,
    id: "pilot-column-07",
    topicIds: [safety, regime],
    type: "single",
    difficulty: "medium",
    score: 5,
    stem: tex`理想两铰等截面压杆所受中心压力为 $80\,\mathrm{kN}$。材料 $E=200\,\mathrm{GPa}$，比例极限为 $200\,\mathrm{MPa}$，截面面积为 $1200\,\mathrm{mm^2}$，最小惯性半径为 $20\,\mathrm{mm}$。规定稳定安全系数至少为 $2$。仅按弹性稳定性设计，下列杆长中可选的最大值是多少？`,
    options: [
      tex`$2200\,\mathrm{mm}$`,
      tex`$2300\,\mathrm{mm}$`,
      tex`$2400\,\mathrm{mm}$`,
      tex`$2500\,\mathrm{mm}$`,
    ],
    answer: ["C"],
    explanation: tex`1. 四个选项的柔度介于 $110$ 与 $125$ 之间，均超过 $\lambda_p=\pi\sqrt{200000/200}\approx99.35$，可用欧拉公式。

2. $I_{\min}=Ai_{\min}^2=480000\,\mathrm{mm^4}$，要求 $P_{\rm cr}\ge 2\times80000\,\mathrm N$。移项得
$$
L\le\pi\sqrt{\frac{200000\times480000}{160000}}\,\mathrm{mm}
\approx2433.47\,\mathrm{mm}.
$$

3. 在标准长度中向下选取 $2400\,\mathrm{mm}$，选 C。

**易错点**　许可长度是上限，不能为凑规格向上取整。`,
  },
  {
    ...base,
    id: "pilot-column-08",
    topicIds: [safety, pinned],
    type: "calculation",
    difficulty: "hard",
    score: 12,
    stem: tex`水平刚梁 AB 长 $4\,\mathrm m$，A 为固定铰支座，距 A 为 $2\,\mathrm m$ 的 C 点由下方竖直两铰压杆 CD 支承。在距 A 为 $1\,\mathrm m$ 处有恒载 $20\,\mathrm{kN}$，另有可移动荷载 $60\,\mathrm{kN}$ 作用在 CB 段，两力均竖直向下。设移动荷载距 A 为 $x$。杆长 $2\,\mathrm m$，$E=200\,\mathrm{GPa}$，$I_{\min}=4.0\times10^5\,\mathrm{mm^4}$，按欧拉公式计算。忽略自重和整体失稳，采用一阶静力分析。规定杆的稳定安全系数为 $2$，求移动荷载的许可位置范围。`,
    options: [],
    answer: [tex`以米为单位，$2\le x\le(\pi^2-1)/3$，最远位置距 A 约 $2.957\,\mathrm m$。`],
    explanation: tex`1. 取力的单位为 kN，长度单位为 m。CD 受压，对梁施加向上的力 $N$。梁对 A 点取矩，$2N=20\times1+60x$，得 $N=10+30x$。

2. 换用 N、mm 计算临界力，$P_{\rm cr}=\pi^2\times200000\times400000/2000^2\,\mathrm N=20\pi^2\,\mathrm{kN}$。

3. 由 $10+30x\le 10\pi^2$ 得 $x\le(\pi^2-1)/3$。与几何范围 $2\le x\le4$ 取交集，得到许可区间。最远位置处杆内压力为 $10\pi^2\,\mathrm{kN}$。

**易错点**　恒载始终占用一部分承载能力，移动力的力臂从 A 点量起。`,
  },
  {
    ...base,
    id: "pilot-column-09",
    topicIds: [length, pinned],
    type: "calculation",
    difficulty: "hard",
    score: 12,
    stem: tex`沿 $x$ 轴的两端铰支等截面直杆长 $4\,\mathrm m$，承受中心压力。截面主惯性半径 $i_z=14\,\mathrm{mm}$、$i_y=24\,\mathrm{mm}$，面积 $1200\,\mathrm{mm^2}$，$E=200\,\mathrm{GPa}$。在杆中点加设刚性侧撑，仅约束 $y$ 向位移，杆身连续且侧撑不约束转角。各方向均可用欧拉公式。求加撑前后临界压力及首先侧移的方向，并求临界压力之比。`,
    options: [],
    answer: [
      tex`加撑前沿 $y$ 向，约 $29.02\,\mathrm{kN}$。加撑后沿 $z$ 向，约 $85.27\,\mathrm{kN}$。后者为前者的 $144/49\approx2.94$ 倍。`,
    ],
    explanation: tex`1. 加撑前两个平面内计算长度均为 $4000\,\mathrm{mm}$。$i_z<i_y$，绕 $z$ 轴弯曲先发生，侧移沿 $y$ 向。用 $P_{\rm cr}=\pi^2EAi^2/L_{\rm eff}^2$ 得 $29.02\,\mathrm{kN}$。

2. 加撑后，$y$ 向侧移在中点必须为零，最低允许模态为两个半波。绕 $z$ 轴的计算长度为 $2000\,\mathrm{mm}$，临界压力升至 $116.07\,\mathrm{kN}$。

3. $z$ 向无新增约束，绕 $y$ 轴的临界压力仍为 $\pi^2\times200000\times1200\times24^2/4000^2\,\mathrm N\approx85.27\,\mathrm{kN}$。取较小值，增大倍数为 $(24/14)^2=144/49$。

**易错点**　单向加撑只能提高对应平面的临界压力。另一平面可能转为控制平面。`,
  },
  {
    ...base,
    id: "pilot-column-10",
    topicIds: [safety, regime, length],
    type: "calculation",
    difficulty: "hard",
    score: 12,
    stem: tex`两端铰支、中心受压的等截面圆管长 $3.6\,\mathrm m$，外径 $D=80\,\mathrm{mm}$，备选壁厚 $t$ 为 $2,3,4,5\,\mathrm{mm}$。工作压力 $36\,\mathrm{kN}$，规定稳定安全系数 $n_s=2.5$。已知 $E=200\,\mathrm{GPa}$，比例极限 $200\,\mathrm{MPa}$。忽略局部屈曲，仅考虑整体弯曲失稳。检验四种规格能否使用欧拉公式，选出符合要求的最薄圆管，并求其实际稳定安全系数。`,
    options: [],
    answer: [
      tex`四种均适用欧拉公式。选 $t=4\,\mathrm{mm}$，$P_{\rm cr}\approx105.31\,\mathrm{kN}$，$n\approx2.93$。`,
    ],
    explanation: tex`1. 内径 $d=D-2t$。由 $I=\pi(D^4-d^4)/64$ 与 $A=\pi(D^2-d^2)/4$ 得 $i=\sqrt{D^2+d^2}/4$。壁厚最小时 $i$ 最大，故最小柔度为 $4\times3600/\sqrt{80^2+76^2}\approx130.50$，仍大于 $\lambda_p=\pi\sqrt{1000}\approx99.35$。

2. 临界力至少应为 $2.5\times36=90\,\mathrm{kN}$。代入 $P_{\rm cr}=\pi^2EI/L^2$，按壁厚从小到大，临界力依次约为 $56.80,82.04,105.31,126.73\,\mathrm{kN}$。

3. 第一个达到限值的是 $4\,\mathrm{mm}$ 规格。实际安全系数为 $105.31/36\approx2.93$。

**易错点**　外径固定时加厚使惯性矩增大，惯性半径却减小。柔度决定公式适用性，承载能力还取决于面积。`,
  },
];

const captions: Record<string, string> = {
  "01": "同材料两铰圆杆，乙的长度和直径均为甲的两倍",
  "02": "两端铰支的直杆沿 x 轴受压，横向侧移记为 v",
  "02-solution": "第一阶屈曲为一个半波，两端侧移为零，中点侧移绝对值最大",
  "03": "固定端在下、自由端在上的竖向压杆，杆长 2 米",
  "04": "长 1.8 米的两铰杆，截面沿 y 向宽 30 毫米、沿 z 向高 60 毫米",
  "05": "两铰实心圆杆的长度和直径",
  "06": "对称双杆支承顶点 C，半跨 1.2 米，高 1.6 米",
  "06-solution": "节点 C 受竖直向下的外力和沿两杆斜向上的压力",
  "07": "两端铰支压杆受 80 千牛中心压力，杆长待选",
  "08": "水平刚梁的左铰、竖直撑杆、恒载和可移动荷载的力臂",
  "09": "杆中点的侧撑仅限制 y 向位移，沿 z 向无侧撑",
  "09-solution": "有侧撑平面中为两个半波，另一平面中为一个半波",
  "10": "圆管两端铰支，外径固定为 80 毫米，壁厚待选",
};
export const columnDrawings: Record<string, { alt: string; width: number; height: number }> =
  Object.fromEntries(
    Object.entries(captions).map(([suffix, alt]) => [
      "pilot-column-" + suffix,
      { alt, width: 540, height: 290 },
    ]),
  );
