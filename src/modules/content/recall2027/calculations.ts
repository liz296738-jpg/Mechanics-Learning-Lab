import type { RecallItem } from "./types";

const tex = String.raw;

export const calculationItems: RecallItem[] = [
  {
    id: "recall-2027-calc-1",
    title: "组合梁受力分析",
    page: 3,
    topicIds: ["internal-hinge", "reactions", "isolation"],
    type: "calculation",
    difficulty: "medium",
    stem: tex`组合梁 $ABC$ 的 $A$ 端固定，$B$ 为内铰，$C$ 为活动铰支座。$AB=a,\,BC=b$，$BC$ 段承受均布载荷 $q$，不计自重。

（1）隔离 $BC$ 杆，画出其受力图；

（2）画出整体 $ABC$ 的受力图，并求 $A$ 端约束反力。`,
    options: [],
    answer: [
      tex`（1）$BC$ 全段受向下的均布载荷 $q$。内铰处 $B_x=0$，$B_y$ 和 $C_y$ 均向上，大小均为 $qb/2$。

（2）整梁保留 $q$ 和 $C_y$，在 $A$ 端画出固定端的三个约束分量。$A_x=0$，$A_y=qb/2$ 向上，$M_A=qab/2$ 逆时针。`,
    ],
    explanation: tex`**（1）先隔离右段。** 取水平向右、竖直向上为正，力矩以逆时针为正。内铰能传递力，不能传递力偶。在 $B$ 画向右的 $B_x$ 和向上的 $B_y$，在 $C$ 只画向上的 $C_y$。在 $BC$ 上方画满跨向下的均布载荷 $q$。

列平衡方程时，把均布载荷等效为作用于 $BC$ 中点的竖直向下力 $qb$。对 $B$ 取矩，两个铰力都没有力臂，得

$$
C_y b-qb\cdot\frac b2=0.
$$

因此 $C_y=qb/2$。再由水平、竖直方向的力平衡得

$$
B_x=0,\qquad B_y=qb-C_y=\frac{qb}{2}.
$$

**（2）再看整梁。** 内铰两侧的作用力与反作用力相互抵消，整梁图中不画 $B_x,B_y$。保留 $BC$ 段上的 $q$ 和 $C$ 处的 $C_y$，在 $A$ 画向右的 $A_x$、向上的 $A_y$ 和逆时针的约束力偶 $M_A$。

水平方向没有其他外力，故 $A_x=0$。由竖直方向平衡得

$$
A_y=qb-C_y=\frac{qb}{2}.
$$

对 $A$ 取矩，均布载荷合力的力臂为 $a+b/2$，$C_y$ 的力臂为 $a+b$。于是

$$
\begin{aligned}
M_A&=qb\left(a+\frac b2\right)\\
&\quad-C_y(a+b)\\
&=\frac{qab}{2}.
\end{aligned}
$$

**复核。** 单独看 $AB$，铰点 $B$ 对它施加大小为 $qb/2$ 的向下力。这个力绕 $A$ 顺时针转动的趋势恰由逆时针力偶 $M_A$ 抵消。`,
  },
  {
    id: "recall-2027-calc-2",
    title: "斜拉杆强度及位移",
    page: 3,
    topicIds: ["joint-shift", "elongation", "allowable", "isolation"],
    type: "calculation",
    difficulty: "medium",
    stem: tex`刚性杆 $BD$ 在 $B$ 处与墙壁铰接，斜杆 $AC$ 两端为光滑铰链，与水平线夹角为 $45^\circ$。$BC=CD=a$，$C,D$ 分别受竖直向下的力 $F_1,F_2$。$AC$ 的截面面积为 $A_0$，弹性模量为 $E$，许用拉应力为 $[\sigma]$。忽略自重，采用小变形理论。

（1）求 $AC$ 杆轴力及正应力，写出强度校核条件；

（2）求 $AC$ 杆的伸长量；

（3）求 $D$ 点竖直位移。`,
    options: [],
    answer: [
      tex`记 $S=F_1+2F_2$。

（1）$N_{AC}=\sqrt 2 S$，受拉。强度条件为 $\sigma_{AC}=\sqrt 2 S/A_0\le [\sigma]$。

（2）伸长量 $\Delta L_{AC}=2aS/(EA_0)$。

（3）$D$ 点向下位移 $\delta_D=4\sqrt 2 aS/(EA_0)$。`,
    ],
    explanation: tex`**（1）用刚性杆的平衡求轴力。** $AC$ 只在两端受铰链力，是二力杆。假设轴力 $N_{AC}$ 为拉力，隔离 $BD$，则 $C$ 处的拉力沿 $CA$ 指向左上方。水平分量通过 $B$，仅竖直分量对 $B$ 有矩。

以逆时针为正，对 $B$ 取矩。$F_1,F_2$ 的力臂分别为 $a,2a$，故

$$
N_{AC}a\sin45^\circ=F_1a+2F_2a.
$$

记 $S=F_1+2F_2$，则 $N_{AC}=\sqrt 2 S$，正号说明斜杆受拉。杆内轴力恒定，截面上的拉应力及强度条件为

$$
\sigma_{AC}=\frac{N_{AC}}{A_0}
=\frac{\sqrt 2 S}{A_0}\le [\sigma].
$$

**（2）求斜杆沿自身轴线的伸长。** 斜杆的水平投影为 $a$，原长 $L_{AC}=a/\cos45^\circ=\sqrt 2 a$。按线弹性轴向变形公式，

$$
\Delta L_{AC}=\frac{N_{AC}L_{AC}}{EA_0}
=\frac{2aS}{EA_0}.
$$

**（3）把杆长变化转成节点位移。** 取竖直向下的位移为正。$BD$ 绕固定铰 $B$ 顺时针转过微小角度时，$C$ 点的水平位移是二阶小量，可忽略。$A$ 不动，因此 $C$ 的竖直位移在原杆轴线 $A$ 至 $C$ 方向上的投影等于斜杆伸长量。

$$
\begin{aligned}
\Delta L_{AC}&=\delta_C\sin45^\circ,\\
\delta_C&=\sqrt 2\,\Delta L_{AC}.
\end{aligned}
$$

同一刚性杆上两点的竖直位移之比等于到转轴的距离之比。$BD/BC=2$，故

$$
\delta_D=2\delta_C=\frac{4\sqrt 2\,aS}{EA_0}.
$$

**复核。** $D$ 比 $C$ 离转轴更远，且 $C$ 的位移只有一部分投影到斜杆上。因此 $\delta_D>\delta_C>\Delta L_{AC}$，方向和倍率均与图示一致。`,
  },
  {
    id: "recall-2027-calc-3",
    title: "阶梯圆轴扭转",
    page: 4,
    topicIds: ["relative-twist", "transmission-torque", "circular-shaft-shear", "shaft-diameter"],
    type: "calculation",
    difficulty: "hard",
    stem: tex`实心阶梯圆轴 $ABCD$ 的 $A$ 端固定，$AB=BC=CD=a$。$AB$ 段直径为 $d_1$，$BD$ 段直径为 $d_2$。在 $B,C,D$ 处分别作用外力偶矩 $2M,M,-2M$（以沿轴线向右的力偶矩矢量为正，$M>0$）。材料切变模量为 $G$。

（1）求各段扭矩并绘制扭矩图；

（2）若 $AB$ 与 $BC$ 段最大扭转切应力相等，求 $d_1/d_2$，保留根式；

（3）求 $A,D$ 两截面间相对扭转角（用已知参数表示）。`,
    options: [],
    answer: [
      tex`（1）从左到右，扭矩图的三个等长平台依次为 $T_{AB}=+M$、$T_{BC}=-M$、$T_{CD}=-2M$。

（2）按题设比较 $AB$ 与 $BC$，得 $d_1/d_2=\sqrt[3]{1}=1$。若要求两段直径不同，则无法满足该等应力条件。

（3）$D$ 相对 $A$ 的有符号扭转角为

$$
\varphi_D-\varphi_A
=\frac{32Ma}{\pi G}\left(\frac1{d_1^4}-\frac3{d_2^4}\right).
$$

代入第（2）问的条件，得 $-64Ma/(\pi Gd_2^4)$。`,
    ],
    explanation: tex`**（1）定正向，逐段截开。** 轴向右为正，正转向按右手定则确定。整轴外力偶矩之和为零，固定端反力偶矩满足

$$
M_A+2M+M-2M=0,
$$

故 $M_A=-M$。约定左段右截面上指向右方的内力偶矩为正扭矩 $T$。取右段作隔离体时，切面上作用的是 $-T$，因此 $T$ 等于切口右侧所有外力偶矩的代数和。

$$
\begin{aligned}
T_{CD}&=-2M,\\
T_{BC}&=M-2M=-M,\\
T_{AB}&=2M+M-2M=M.
\end{aligned}
$$

画图时以轴向位置为横坐标，正扭矩画在上方。$AB$ 段画在 $+M$，过 $B$ 向下跳 $2M$，过 $C$ 再向下跳 $M$，到 $D$ 向上跳 $2M$ 回零。段内无分布力偶，各段都是水平线。

**（2）比较最大切应力的大小。** 实心圆轴的抗扭截面系数 $W_p=\pi d^3/16$，故 $\tau_{\max}=16|T|/(\pi d^3)$。由两段最大切应力相等，

$$
\frac{16|T_{AB}|}{\pi d_1^3}
=\frac{16|T_{BC}|}{\pi d_2^3}.
$$

两段扭矩方向相反，大小相同，所以

$$
\frac{d_1}{d_2}
=\sqrt[3]{\frac{|T_{AB}|}{|T_{BC}|}}
=\sqrt[3]{1}=1.
$$

**题图与条件核对。** 回忆题图把两段画成不同直径，题面指定比较的却是 $AB$ 与 $BC$。按所给力偶，两段等应力时只能等直径。扭矩大小为 $2M$ 的是 $CD$ 段，不能将它代入本问。

**（3）累加各段有符号的扭转角。** 令 $J_i=\pi d_i^4/32$ 为直径 $d_i$ 对应的极惯性矩。每段长度均为 $a$，$BC$ 与 $CD$ 共用 $J_2$。按线弹性圆轴扭转公式，

$$
\begin{aligned}
\varphi_D-\varphi_A
&=\frac{T_{AB}a}{GJ_1}+\frac{T_{BC}a}{GJ_2}\\
&\quad+\frac{T_{CD}a}{GJ_2}\\
&=\frac{Ma}{GJ_1}-\frac{3Ma}{GJ_2}.
\end{aligned}
$$

代入极惯性矩得

$$
\varphi_D-\varphi_A
=\frac{32Ma}{\pi G}\left(\frac1{d_1^4}-\frac3{d_2^4}\right).
$$

若沿用第（2）问的 $d_1=d_2$，前两段扭转角恰好抵消，剩下 $CD$ 段的 $-64Ma/(\pi Gd_2^4)$。负号表示转向与规定的正转向相反，角度大小取绝对值，单位为弧度。`,
  },
  {
    id: "recall-2027-calc-4",
    title: "T 形截面外伸梁",
    page: 4,
    topicIds: [
      "unequal-edge-stresses",
      "beam-uniform-extrema",
      "beam-critical-cuts",
      "parallel-axis-tee",
      "reactions",
    ],
    type: "calculation",
    difficulty: "hard",
    stem: tex`外伸梁 $ABC$ 在 $A$ 处为固定铰支座，$B$ 处为活动铰支座，$AB=2a,\,BC=a$。$AB$ 段靠近 $B$ 的长度 $a$ 范围内承受均布载荷 $q$，$C$ 端作用顺时针力偶矩 $M_0$。已知 $q>0,\,M_0=qa^2/4$。T 形截面翼缘宽 $b$、厚 $t$，腹板宽 $s$，总高 $h$，其中 $b>s>0,\,h>t>0$。许用拉、压应力分别为 $[\sigma_t],[\sigma_c]$，忽略自重。

（1）求支座反力，绘制剪力图与弯矩图；

（2）求截面形心和形心轴惯性矩，写出梁的最大拉、压应力及强度校核条件。`,
    options: [],
    answer: [
      tex`（1）$A_x=0$，$A_y=qa/8$、$B_y=7qa/8$，均向上。自 $A$ 向右量 $x$。剪力先为 $qa/8$，从 $x=a$ 起线性减到 $B$ 左侧的 $-7qa/8$，在 $B$ 跳至零，外伸段为零。

弯矩由零线性增至 $M(a)=qa^2/8$，接下来的均布段为开口向下的抛物线。在 $x=9a/8$ 处，$M_+=17qa^2/128$。从 $B$ 到 $C$ 左侧，$M_-=-qa^2/4$。

（2）形心在腹板对称线上，距上缘

$$
\bar y=\frac{bt^2+s(h^2-t^2)}{2[bt+s(h-t)]}.
$$

水平形心轴惯性矩为

$$
\begin{aligned}
I_z&=\frac{bt^3+s(h^3-t^3)}{3}\\
&\quad-[bt+s(h-t)]\bar y^2.
\end{aligned}
$$

令 $c_t=\bar y$、$c_b=h-\bar y$。最大拉应力与最大压应力的大小须分别满足

$$
\begin{aligned}
\sigma_{t,\max}
&=\frac{\max\{M_+c_b,|M_-|c_t\}}{I_z}\\
&\le [\sigma_t],
\end{aligned}
$$

$$
|\sigma_c|_{\max}
=\frac{|M_-|c_b}{I_z}\le [\sigma_c].
$$`,
    ],
    explanation: tex`**（1）求支座反力。** 均布载荷只覆盖 $a\le x\le2a$。合力 $qa$ 向下，作用线距 $A$ 为 $3a/2$。取竖直向上、逆时针为正，顺时针端力偶记作 $-M_0$。对 $A$ 取矩得

$$
2aB_y-qa\cdot\frac{3a}{2}-M_0=0.
$$

代入 $M_0=qa^2/4$，再用竖直力和水平力平衡，得

$$
\begin{aligned}
B_y&=\frac{7qa}{8},\\
A_y&=qa-B_y=\frac{qa}{8},\\
A_x&=0.
\end{aligned}
$$

**分段求剪力和弯矩。** $x$ 从 $A$ 向右量。取左段时，右切面上剪力 $V$ 向下为正，弯矩 $M$ 逆时针为正，对应下缘受拉。两张图都把正值画在横轴上方。

从 $A$ 到载荷起点，$0<x<a$，切口左边只有 $A_y$。剪力为常量，弯矩为直线。

$$
V=\frac{qa}{8},\qquad M=\frac{qa}{8}x.
$$

在 $a\le x<2a$ 内，切口左边已有长度 $x-a$ 的均布载荷，其合力到切口的距离为 $(x-a)/2$。故

$$
\begin{aligned}
V&=\frac{qa}{8}-q(x-a),\\
M&=\frac{qa}{8}x-\frac q2(x-a)^2.
\end{aligned}
$$

剪力从 $qa/8$ 线性降至 $V(B^-)=-7qa/8$。经过 $B$ 时，向上的反力使剪力跳升 $7qa/8$ 到零。外伸段 $2a<x<3a$ 上，取切口右段，只有顺时针端力偶，故

$$
V=0,\qquad M=-M_0=-\frac{qa^2}{4}.
$$

**标出弯矩图的峰值和零点。** 从 $M(A)=0$ 直线连到 $M(a)=qa^2/8$。均布段满足 $M'=V$、$M''=-q$，画开口向下的抛物线。令 $V=0$，得 $x_*=9a/8$，代回得最大正弯矩

$$
\begin{aligned}
M_+&=\frac{qa}{8}\cdot\frac{9a}{8}
-\frac q2\left(\frac a8\right)^2\\
&=\frac{17qa^2}{128}.
\end{aligned}
$$

令 $u=x/a$，均布段内 $M=0$ 即 $4u^2-9u+4=0$。仅较大根落在 $1\le u\le2$ 内，反弯点为 $x=(9+\sqrt{17})a/8$。

在 $B$ 点，$M(2a)=qa^2/4-qa^2/2=-qa^2/4$。梁身在此连续，支座没有施加集中力偶，弯矩也连续。由 $B$ 至 $C$ 左侧画水平线，最小弯矩 $M_-=-qa^2/4$。在 $C$ 处因顺时针端力偶，图线向上跳 $M_0$ 回零。

**（2）求 T 形截面的形心。** 图中翼缘在上。沿对称线从上缘向下量 $y$，水平形心轴记作 $z$。将截面分成上翼缘和翼缘以下的腹板，面积和各自的形心坐标为

$$
\begin{aligned}
A_f&=bt,& y_f&=\frac t2,\\
A_w&=s(h-t),& y_w&=\frac{h+t}{2}.
\end{aligned}
$$

对上缘取面积静矩，得

$$
\bar y=\frac{A_f y_f+A_w y_w}{A_f+A_w}.
$$

形心位于腹板竖向对称线上，距翼缘左边 $b/2$。因 $b>s$，有

$$
\frac h2-\bar y
=\frac{(b-s)t(h-t)}{2(A_f+A_w)}>0.
$$

所以形心偏向上翼缘。上、下边缘到形心轴的距离分别为 $c_t=\bar y$ 和 $c_b=h-\bar y$，且 $c_b>c_t$。

**求水平形心轴惯性矩。** 对两个矩形分别用平行移轴公式，腹板高度取 $h-t$，避免重复计入翼缘。

$$
\begin{aligned}
I_f&=\frac{bt^3}{12}+A_f(\bar y-y_f)^2,\\
I_w&=\frac{s(h-t)^3}{12}+A_w(y_w-\bar y)^2,\\
I_z&=I_f+I_w.
\end{aligned}
$$

也可先求对上缘的惯性矩 $I_0$，再平移到水平形心轴，得到同一结果。

$$
\begin{aligned}
I_0&=\frac{bt^3+s(h^3-t^3)}{3},\\
I_z&=I_0-(A_f+A_w)\bar y^2.
\end{aligned}
$$

**逐处比较拉、压应力。** 拉应力取正。由 $\sigma=M(y-\bar y)/I_z$，弯矩变号时，上下缘的受拉、受压状态互换。

在 $x_*=9a/8$ 处，下缘受拉，上缘受压。

$$
\begin{aligned}
\sigma_{\text{下}}&=M_+c_b/I_z,\\
\sigma_{\text{上}}&=-M_+c_t/I_z.
\end{aligned}
$$

在 $B$ 截面及整个外伸段，上缘受拉，下缘受压。

$$
\begin{aligned}
\sigma_{\text{上}}&=|M_-|c_t/I_z,\\
\sigma_{\text{下}}&=-|M_-|c_b/I_z.
\end{aligned}
$$

将两处拉应力比较，得到拉伸强度条件

$$
\begin{aligned}
\sigma_{t,\max}
&=\frac{qa^2}{128I_z}\max\{17c_b,32c_t\}\\
&\le [\sigma_t].
\end{aligned}
$$

若 $17c_b>32c_t$，最大拉应力出现在 $x_*$ 的下缘。若 $17c_b<32c_t$，则出现在外伸段的上缘。等号成立时两处同样危险。

由于 $|M_-|>M_+$ 且 $c_b>c_t$，最大压应力一定出现在 $B$ 截面及外伸段的下缘。其大小须满足

$$
|\sigma_c|_{\max}=\frac{qa^2 c_b}{4I_z}
\le [\sigma_c].
$$

拉、压两项均满足才通过强度校核。仅按弯矩绝对值选一个截面，可能漏掉跨内下缘的最大拉应力。`,
  },
  {
    id: "recall-2027-calc-5",
    title: "拉伸与弯曲组合变形",
    page: 5,
    topicIds: ["axial-force-and-bending", "bending-section-modulus", "allowable"],
    type: "calculation",
    difficulty: "medium",
    stem: tex`如图，压力机机架的直立柱下端固定，截面为直径 $d$ 的实心圆。机架受到竖直向上的集中力 $F$，其作用线与立柱轴线的水平距离为 $e$。材料许用拉应力为 $[\sigma]$。忽略自重及应力集中，仅按直立柱危险截面的最大拉应力条件确定许可载荷。

试求机架所能承受的最大许可载荷 $[F]$（以 $d,e,[\sigma]$ 表示）。`,
    options: [],
    answer: [
      tex`直立柱靠近载荷作用线一侧的边缘拉应力最大。最大许可载荷为

$$
[F]=\frac{\pi d^3[\sigma]}{4(d+8e)}.
$$`,
    ],
    explanation: tex`**截开直立柱，确定内力。** 沿图示 $m$–$m$ 截面切开，取上部机架。向上的 $F$ 使截面承受轴向拉力，偏心距 $e$ 又使它绕截面形心产生逆时针力矩。为保持上部平衡，切面上有向下的拉力和顺时针内力偶。故

$$
N=F,\qquad |M|=Fe.
$$

**找拉应力相加的一侧。** 轴力使全截面均匀受拉。上部机架的切面右侧纤维受拉时，对上部产生向下的力，提供顺时针力矩。因此靠近 $F$ 作用线的右缘，弯曲拉应力与轴向拉应力同号。

实心圆截面的面积、对形心直径的惯性矩和抗弯截面系数分别为

$$
\begin{aligned}
A&=\frac{\pi d^2}{4},\\
I&=\frac{\pi d^4}{64},\\
W&=\frac{I}{d/2}=\frac{\pi d^3}{32}.
\end{aligned}
$$

**叠加应力，解出许可载荷。** 右缘取加号，左缘取减号。最大拉应力满足

$$
\begin{aligned}
\sigma_{t,\max}&=\frac{F}{A}+\frac{Fe}{W}\\
&=\frac{4F}{\pi d^2}+\frac{32Fe}{\pi d^3}\\
&=\frac{4F(d+8e)}{\pi d^3}\le [\sigma].
\end{aligned}
$$

达到许用拉应力时取等号，得

$$
[F]=\frac{\pi d^3[\sigma]}{4(d+8e)}.
$$

**复核。** 令 $e=0$，有 $[F]=A[\sigma]$，与轴心拉伸一致。直径不变时，偏心距越大，许可载荷越小。题目仅校核直立柱的最大拉应力，未计机架转角处的应力集中。`,
  },
];
