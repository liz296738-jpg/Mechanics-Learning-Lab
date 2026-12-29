import type { Question } from "../schema";

const tex = String.raw;
const base = {
  version: 1,
  aiAssisted: true,
  source: "原创专项 · 梁的剪力与弯矩",
};
const convention = "忽略梁自重。取左段，右切面剪力向下、弯矩逆时针为正。";
const section = "section";
const point = "point-load-segments";
const couple = "beam-critical-cuts";
const area = "beam-load-derivatives";
const peak = "beam-uniform-extrema";

export const beamQuestions: Question[] = [
  {
    ...base,
    id: "pilot-beam-01",
    topicIds: [section],
    type: "single",
    difficulty: "easy",
    score: 3,
    stem:
      "水平悬臂梁 AB 左端固定，右端 B 受向下的 6 kN 集中力。K 截面在 B 左侧 1.5 m 处。求 K 处的剪力和弯矩，单位依次为 kN 和 kN·m。" +
      convention,
    options: [tex`$(-6,-9)$`, tex`$(+6,+9)$`, tex`$(+6,-9)$`, tex`$(-6,+9)$`],
    answer: ["C"],
    explanation: tex`**1. 选取右段。** 截取 KB，可避开固定端的未知反力和反力矩。右段左切面上，正剪力向上，正弯矩顺时针。

**2. 分别列平衡式。** 由 $V_K-6=0$ 得 $V_K=+6\,\mathrm{kN}$。以 K 为矩心，逆时针为正，$-M_K-6\times1.5=0$，故 $M_K=-9\,\mathrm{kN\cdot m}$。

**易错点**　换取右段时，内力正向要同时反过来。力臂取 KB 的长度。`,
  },
  {
    ...base,
    id: "pilot-beam-02",
    topicIds: [point, section],
    type: "single",
    difficulty: "easy",
    score: 3,
    stem:
      tex`简支梁 AB 跨长 5 m，距 A 端 2 m 的 C 处仅施加向下集中力 10 kN。定义跳量为右极限减左极限。问 $(\Delta V,\Delta M)$ 为多少？单位依次为 kN 和 kN·m。` +
      convention,
    options: [tex`$(-10,0)$`, tex`$(+10,0)$`, tex`$(0,-20)$`, tex`$(-10,+12)$`],
    answer: ["A"],
    explanation: tex`**1. 先求两侧剪力。** 整梁对 A 取矩，$5R_B=10\times2$，得 $R_B=4\,\mathrm{kN}$、$R_A=6\,\mathrm{kN}$。C 左右剪力分别为 $6$ 和 $6-10=-4$，跳量为 $-10\,\mathrm{kN}$。

**2. 核对弯矩。** 左侧计算得 $6\times2=12$，右侧计算得 $4\times3=12$，单位均为 kN·m。两者相减为零。

**易错点**　集中力使剪力图跳变、弯矩图转折。C 处的弯矩值与弯矩跳量是两个量。`,
  },
  {
    ...base,
    id: "pilot-beam-03",
    topicIds: [section, couple],
    type: "multiple",
    difficulty: "medium",
    score: 5,
    stem:
      tex`简支梁 AB 跨长 6 m，从 A 向右量 $x$。仅 $1\le x\le4$ 的区段承受向下均布载荷 4 kN/m，K 位于 $x=5$，长度均以 m 计。以下哪些判断正确？` +
      convention,
    options: [
      "左支座向上反力为 7 kN",
      "均布合力到 K 的力臂为 1.5 m",
      tex`$V_K=-5\,\mathrm{kN}$`,
      tex`$M_K=+5\,\mathrm{kN\cdot m}$`,
    ],
    answer: ["A", "C", "D"],
    explanation: tex`**1. 等效均布载荷。** 合力 $Q=4\times3=12\,\mathrm{kN}$，通过加载段中点 $x=2.5\,\mathrm{m}$。合力到 K 的力臂为 $5-2.5=2.5\,\mathrm{m}$。

**2. 整梁平衡。** 对 A 取矩，$R_B=12\times2.5/6=5\,\mathrm{kN}$。所以 $R_A=12-5=7\,\mathrm{kN}$。

**3. 截取左段。** $V_K=7-12=-5\,\mathrm{kN}$，$M_K=7\times5-12\times2.5=5\,\mathrm{kN\cdot m}$。取右段 KB 亦得 $M_K=5\times1$。

**易错点**　加载结束点与 K 之间还有 1 m 的空载段，力臂要包含这段距离。`,
  },
  {
    ...base,
    id: "pilot-beam-04",
    topicIds: [area, peak],
    type: "multiple",
    difficulty: "medium",
    score: 5,
    stem:
      tex`取梁中一段 CD，长 3 m，段内仅受向下均布载荷。已知 $V_{C^+}=+6\,\mathrm{kN}$、$V_{D^-}=-6\,\mathrm{kN}$、$M_{C^+}=+4\,\mathrm{kN\cdot m}$。以下哪些判断正确？` +
      convention,
    options: [
      "向下均布载荷强度为 2 kN/m",
      "弯矩在 CD 中点达到本段最大值",
      "D 左侧弯矩为零",
      "本段最大弯矩为 8.5 kN·m",
    ],
    answer: ["B", "D"],
    explanation: tex`**1. 用剪力图求载荷。** 剪力图为斜直线，斜率为 $(-6-6)/3=-4\,\mathrm{kN/m}$，故向下均布载荷强度为 4 kN/m。

**2. 由面积确定端值。** 两个三角形有向面积相消，$M_{D^-}-M_{C^+}=0$，所以 $M_{D^-}=4\,\mathrm{kN\cdot m}$。

**3. 判断极值。** 剪力从正变负，在中点为零。中点弯矩为 $4+\tfrac12\times1.5\times6=8.5\,\mathrm{kN\cdot m}$。

**易错点**　有向面积算出的是弯矩增量，段首的弯矩不能漏掉。`,
  },
  {
    ...base,
    id: "pilot-beam-05",
    topicIds: [couple, point],
    type: "calculation",
    difficulty: "medium",
    score: 8,
    stem:
      "简支梁 AB 跨长 6 m。距 A 端 2 m 的 C 处施加逆时针力偶 12 kN·m，距 A 端 4 m 的 D 处施加向下集中力 9 kN。求 C 左右两侧的剪力和弯矩，并说明弯矩是否变号。" +
      convention,
    options: [],
    answer: [
      tex`$V_{C^-}=V_{C^+}=+5\,\mathrm{kN}$。$M_{C^-}=+10\,\mathrm{kN\cdot m}$，$M_{C^+}=-2\,\mathrm{kN\cdot m}$，弯矩跳降并变号。`,
    ],
    explanation: tex`**1. 求两端竖向反力。** 对 A 取矩，$6R_B+12-9\times4=0$。所以 $R_B=4\,\mathrm{kN}$，$R_A=9-4=5\,\mathrm{kN}$。

**2. 截取 C 两侧。** 力偶无合力，故两侧剪力均为 $+5\,\mathrm{kN}$。左极限 $M_{C^-}=5\times2=10$。越过逆时针外偶后，$M_{C^+}=10-12=-2$，单位为 kN·m。

**3. 改用右段验算。** 在 C 右侧切开，$M_{C^+}=4\times4-9\times2=-2\,\mathrm{kN\cdot m}$，与前式一致。

**易错点**　集中力偶直接以矩的形式加入平衡式，不能再乘距离。此处变号由跳跃引起，左右极限均不为零。`,
  },

  {
    ...base,
    id: "pilot-beam-06",
    topicIds: [point, area, section],
    type: "drawing",
    difficulty: "medium",
    score: 10,
    stem:
      "简支梁 AB 跨长 8 m。距 A 端 2 m 的 C 点与 6 m 的 D 点分别受 12 kN、4 kN 的向下集中力。作剪力图和弯矩图，标明剪力跳量和最大弯矩的位置与数值。" +
      convention,
    options: [],
    answer: [
      tex`AC、CD、DB 三段剪力依次为 $+10,-2,-6$ kN。C、D 处剪力跳量依次为 $-12,-4$ kN。A、C、D、B 处弯矩依次为 $0,20,12,0$ kN·m，最大值在 C。`,
    ],
    explanation: tex`**1. 求支反力。** 对 A 取矩得 $R_B=(12\times2+4\times6)/8=6\,\mathrm{kN}$，所以 $R_A=16-6=10\,\mathrm{kN}$。

**2. 自左向右绘剪力图。** 从 $+10$ 起步，在 C 跳降 12 至 $-2$，在 D 再降 4 至 $-6$。过 B 后由反力补回到零，单位为 kN。

**3. 用剪力图面积绘弯矩图。** $M_A=0$，$M_C=10\times2=20$，$M_D=20-2\times4=12$，$M_B=12-6\times2=0$，单位为 kN·m。各段以直线相连。剪力只在 C 由正变负，弯矩在那里最大。

**易错点**　集中力处的剪力可能直接从正值跳到负值。只求 $V=0$ 会漏掉这种折点极值。`,
  },
  {
    ...base,
    id: "pilot-beam-07",
    topicIds: [area, section],
    type: "calculation",
    difficulty: "medium",
    score: 10,
    stem:
      tex`简支梁 AB 长 6 m，全跨受向下三角形载荷，强度从 A 处 6 kN/m 线性减至 B 处零。以 A 为原点向右量 $x$，写出剪力方程、弯矩方程，求最大弯矩及其位置。` +
      convention,
    options: [],
    answer: [
      tex`以 m、kN 为单位，$V=12-6x+x^2/2$，$M=12x-3x^2+x^3/6$。在 $x=(6-2\sqrt{3})\,\mathrm{m}$ 处（约 2.536 m），$M_{\max}=8\sqrt{3}\,\mathrm{kN\cdot m}$。`,
    ],
    explanation: tex`**1. 定位合力。** 三角形合力 $Q=6\times6/2=18\,\mathrm{kN}$，距大端 A 为 $6/3=2\,\mathrm{m}$。由整梁平衡得 $R_B=18\times2/6=6\,\mathrm{kN}$，$R_A=12\,\mathrm{kN}$。

**2. 逐次积分。** 以下长度以 m 计，力以 kN 计。$V'=x-6$，代入 $V(0^+)=12$ 得 $V=12-6x+x^2/2$。由 $M'=V$ 和 $M(0)=0$ 得 $M=12x-3x^2+x^3/6$。代入 $x=6$ 有 $M=0$。

**3. 求最大值。** $V=0$ 给出 $x=6\pm2\sqrt3$，只取跨度内的减号根。剪力由正转负。令 $u=6-x=2\sqrt3$，则 $M_{\max}=6u-u^3/6=8\sqrt3\approx13.856$ kN·m。

**易错点**　合力作用点距大端三分之一跨。求截面内力时只积入截面一侧的载荷。`,
  },
  {
    ...base,
    id: "pilot-beam-08",
    topicIds: [peak, area, section],
    type: "drawing",
    difficulty: "hard",
    score: 15,
    stem:
      tex`外伸梁在 A、B 简支，AB 长 6 m，右侧 BC 外伸 3 m。仅 AB 段受向下均布载荷 4 kN/m，端点 C 另受向下集中力 8 kN。作剪力图和弯矩图，求段内反弯点、最大正弯矩及全梁最大绝对弯矩的位置和数值。` +
      convention,
    options: [],
    answer: [
      tex`AB 的剪力由 $+8$ 线性降至 $-16$ kN，BC 为 $+8$ kN。从 A 向右 4 m 为反弯点。距 A 端 2 m 处最大正弯矩为 $8\,\mathrm{kN\cdot m}$。B 截面 $M_B=-24\,\mathrm{kN\cdot m}$，全梁最大绝对弯矩为 $24\,\mathrm{kN\cdot m}$。`,
    ],
    explanation: tex`**1. 整梁平衡。** 关于 A，$6R_B=24\times3+8\times9$，得 $R_B=24\,\mathrm{kN}$，$R_A=32-24=8\,\mathrm{kN}$。

**2. 分段作图。** 以 A 为原点向右量 $x$，单位取 m、kN。AB 段 $V=8-4x$，$M=8x-2x^2$。在 B 处 $V$ 从 $-16$ 跳升到 $+8$，弯矩连续。BC 段 $V=8$，$M=-8(9-x)$，至自由端 C 弯矩回零。

**3. 区分极值与变号。** AB 段 $V=0$ 给出 $x=2$，此处 $M=8$。由 $M=2x(4-x)$ 得段内变号点 $x=4$。B 处 $M=-24$，比较各端点与极值点，绝对值最大处是 B。

**易错点**　支座 B 处梁连续，外伸段的端力使该处出现负弯矩。不能把支座 B 当成梁内铰。`,
  },
  {
    ...base,
    id: "pilot-beam-09",
    topicIds: [couple, peak, area],
    type: "drawing",
    difficulty: "hard",
    score: 15,
    stem:
      "悬臂梁 AB 长 6 m，左端 A 固定，全长受 2 kN/m 向下均布载荷。跨中 C 另受逆时针集中力偶 16 kN·m。作剪力图、弯矩图，找出梁内弯矩连续过零的位置，求全梁最大绝对弯矩。" +
      convention,
    options: [],
    answer: [
      tex`从 A 向右量 $x$，单位取 m、kN。$V=12-2x$。AC 段 $M=16-(6-x)^2$，CB 段 $M=-(6-x)^2$。距 A 端 2 m 处弯矩连续过零。A 处 $M_A=-20\,\mathrm{kN\cdot m}$，最大绝对弯矩为 $20\,\mathrm{kN\cdot m}$。`,
    ],
    explanation: tex`**1. 由右段反推。** 取 $u=6-x$，右段承担向下合力 $2u$，力臂 $u/2$。所以 $V=2u$，CB 段 $M=-2u\times u/2=-u^2$。

**2. 跨越力偶。** 当截面在 C 左侧，右段多了逆时针力偶，故 $M=16-u^2$。$M_{C^-}=7$、$M_{C^+}=-9$，从左至右跳降 16 kN·m，剪力连续。

**3. 查过零点与最值。** 在 AC 段令 $16-u^2=0$，得 $u=4$，故 $x=2$。两段内部均有 $V>0$，各自的弯矩单调增加。比较 $-20,7,-9,0$，固定端 A 的弯矩绝对值最大。

**易错点**　图上连接集中力偶左右极限的竖线只是跳量标记，C 处没有弯矩为零的截面。`,
  },
  {
    ...base,
    id: "pilot-beam-10",
    topicIds: [point, section],
    type: "calculation",
    difficulty: "hard",
    score: 15,
    stem:
      tex`简支梁 AB 长 8 m。一对间距固定为 2 m 的向下集中力沿梁缓慢移动，左轮 C 为 12 kN，右轮 D 为 4 kN。两轮始终在梁上（含支座），忽略冲击。记 $x=AC$。求所有允许位置中全梁能出现的最大弯矩，并指出对应的 $x$ 与截面。` +
      convention,
    options: [],
    answer: [tex`当 $x=3.75\,\mathrm{m}$ 时，左轮 C 下方出现最大弯矩 $28.125\,\mathrm{kN\cdot m}$。`],
    explanation: tex`**1. 确定范围与候选截面。** 取单位 m、kN。两轮均在梁上要求 $0\le x\le6$。对 A 取矩得 $R_B=[12x+4(x+2)]/8=2x+1$，故 $R_A=15-2x$。每个位置的弯矩图分段线性，支座弯矩为零，最大值可在两轮下比较。

**2. 分别求轮下弯矩的最大值。** 从左侧看 C，$M_C=x(15-2x)=28.125-2(x-3.75)^2$。从右侧看 D，$M_D=(2x+1)(6-x)=21.125-2(x-2.75)^2$。两个顶点都在允许范围内。

**3. 比较与复核。** 取较大的 $28.125$，对应 $x=3.75$。这时 C 两侧剪力为 $+7.5$ 与 $-4.5$ kN，弯矩确在 C 取得峰值。

**易错点**　重轮在跨中时的弯矩只有 $4\times7=28$ kN·m。另一轮也在移动，不能套用单一集中力的跨中结论。`,
  },
];

const captions = [
  "悬臂梁右端向下受力，截面 K 距自由端 1.5 m",
  "长 5 m 的简支梁，距左端 2 m 处受集中力",
  "简支梁的局部均布载荷及加载区右侧的 K 截面",
  "均布载荷作用下的 CD 梁段与两端已知剪力",
  "简支梁 C 点受逆时针力偶，D 点受向下集中力",
  "简支梁两集中力位置及各段尺寸",
  "简支梁受左高右低的向下三角形载荷",
  "AB 均布加载，外伸端 C 受向下集中力",
  "悬臂梁全长均布加载，中点 C 受逆时针力偶",
  "两移动轮载同时位于简支梁内，轮距为 2 m",
];

export const beamDrawings: Record<string, { alt: string; width: number; height: number }> =
  Object.fromEntries(
    beamQuestions.map(({ id }, i) => [id, { alt: captions[i], width: 560, height: 216 }]),
  );
for (const [id, alt] of [
  ["pilot-beam-06-solution", "双集中力简支梁的剪力阶梯图与分段直线弯矩图"],
  ["pilot-beam-08-solution", "外伸梁剪力、弯矩图，标注跨内极值和变号位置"],
  ["pilot-beam-09-solution", "悬臂梁的线性剪力图及集中力偶两侧的弯矩跳量"],
])
  beamDrawings[id] = { alt, width: 560, height: 350 };
