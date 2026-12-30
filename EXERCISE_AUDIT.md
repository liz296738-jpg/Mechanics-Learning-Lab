# 必做题逐题复算表

从题干读入参数，按另外编写的公式复算。全部 304 题通过数值与单位检查，覆盖 67 类模型。配图可在解压后的目录中点击查看。题号对应题库 ID 的后三位。

- 复算列最多显示 10 位有效数字，计算过程保留原精度。按题库展示精度比较，相对误差容限为 0.0051%，接近零时绝对误差容限为 1e-10。
- 多个数值按参考答案的顺序列出。单选比较最接近的选项。判断题列出实际计算值，与题目中的说法对照。证明题只列结论。
- 对 43 道含上下限的题，另列按题中单位每 0.01 一档的可选边界。下限向上取，上限向下取，计算时使用未舍入值。
- 本表用于复核计算结果，未对完整文字论证作形式化验证。图示按题设阅读，不从画面量取尺寸。详细范围见[测试记录](TEST_RESULTS.md)。

| 题号 | 题型 | 题库参考答案 | 独立复算 | 配图 |
| --- | --- | --- | --- | --- |
| 001 | 拉扭组合的危险点 | C · 35.779 MPa | 35.77913385 MPa | [题图](public/mechanics/type-001.svg) |
| 002 | 由弯矩峰值校核强度 | 9.0703 MPa | 9.070294785 MPa | [题图](public/mechanics/type-002.svg) |
| 003 | 圆轴内的切应力梯度 | B · 8.1859 MPa | 8.185939267 MPa | [题图](public/mechanics/type-003.svg) |
| 004 | 断后伸长率 | C · 14.4 % | 14.4 % | 无图 |
| 005 | 单载荷下的内力图 | 剪力由 4.6667 跳至 −2.3333 kN，弯矩峰值 9.3333 kN·m。 | 4.666666667 kN，-2.333333333 kN，9.333333333 kN·m | [题图](public/mechanics/type-005.svg) · [解答图](public/mechanics/type-005-solution.svg) |
| 006 | 拉扭组合的危险点 | C · 39.543 MPa | 39.54291249 MPa | [题图](public/mechanics/type-006.svg) |
| 007 | 广义胡克定律 | 28.5 με | 28.5 με | [题图](public/mechanics/type-007.svg) |
| 008 | 线应变与胡克定律 | 272.73 με | 272.7272727 με | [题图](public/mechanics/type-008.svg) |
| 009 | 圆轴的强度储备 | B · 172.41 N·m | 172.4106048 N·m（分档 ≤ 172.41 N·m） | [题图](public/mechanics/type-009.svg) |
| 010 | 合力的两个正交分量 | D · 9.434 N | 9.433981132 N | [题图](public/mechanics/type-010.svg) |
| 011 | 挠曲线与边界条件 | 1.7882 mrad | 1.78817734 mrad | [题图](public/mechanics/type-011.svg) |
| 012 | 截面核心与偏心限值 | 理论上限约为 23 mm | 23 mm（分档 ≤ 23 mm） | [题图](public/mechanics/type-012.svg) |
| 013 | 轴段扭转变形 | 15.732 mrad | 15.73158193 mrad | [题图](public/mechanics/type-013.svg) |
| 014 | 销钉双剪 | D · 26.369 MPa | 26.36886631 MPa | [题图](public/mechanics/type-014.svg) |
| 015 | 移至基准点的附加力偶 | 67 kN·m | 67 kN·m | [题图](public/mechanics/type-015.svg) |
| 016 | 平行移轴 | D · 16666667 mm⁴ | 16666666.67 mm⁴ | [题图](public/mechanics/type-016.svg) |
| 017 | 扭转与弯曲的截面惯性矩 | 10000 mm⁴ | 10000 mm⁴ | [题图](public/mechanics/type-017.svg) |
| 018 | 圆轴内的切应力梯度 | C · 5.3451 MPa | 5.345118178 MPa | [题图](public/mechanics/type-018.svg) |
| 019 | 给定载荷的拉杆选型 | D · 154.05 mm² | 154.0540541 mm²（分档 ≥ 154.06 mm²） | [题图](public/mechanics/type-019.svg) |
| 020 | 正应力与切应力校核 | 正应力 31.696 MPa，切应力 1.3946 MPa。 | 31.69609316 MPa，1.394628099 MPa | [题图](public/mechanics/type-020.svg) |
| 021 | 屈曲方向与柔度 | B · 294.17 | 294.1666667 | [题图](public/mechanics/type-021.svg) |
| 022 | 强度和转角双重限制 | 理论上限约为 439.72244 N·m | 439.7224405 N·m（分档 ≤ 439.72 N·m） | [题图](public/mechanics/type-022.svg) |
| 023 | 隔离横杆求斜索拉力 | 12 kN | 12 kN | [题图](public/mechanics/type-023.svg) |
| 024 | 销钉双剪 | 25.984 MPa | 25.9844805 MPa | [题图](public/mechanics/type-024.svg) |
| 025 | 圆轴内的切应力梯度 | 13.296 MPa | 13.29578399 MPa | [题图](public/mechanics/type-025.svg) |
| 026 | 无载外伸段的位移 | C · 0.083333 mm | 0.08333333333 mm | [题图](public/mechanics/type-026.svg) |
| 027 | 最大面内主应力 | 31.809 MPa | 31.80865205 MPa | [题图](public/mechanics/type-027.svg) |
| 028 | 稳定许可压力 | 理论上限约为 0.8546643 kN | 0.8546643006 kN（分档 ≤ 0.85 kN） | [题图](public/mechanics/type-028.svg) |
| 029 | 多余支反力的位移协调 | A · 2.4375 kN | 2.4375 kN | [题图](public/mechanics/type-029.svg) |
| 030 | 双剪与挤压的比较 | 切应力 25.465 MPa，挤压应力 100 MPa。 | 25.46479089 MPa，100 MPa | [题图](public/mechanics/type-030.svg) |
| 031 | 节点平衡与拉杆选型 | 理论下限约为 218.18182 mm² | 218.1818182 mm²（分档 ≥ 218.19 mm²） | [题图](public/mechanics/type-031.svg) |
| 032 | 矩形抗弯截面系数 | D · 110917 mm³ | 110916.6667 mm³ | [题图](public/mechanics/type-032.svg) |
| 033 | 给定载荷的拉杆选型 | 理论下限约为 161.53847 mm² | 161.5384615 mm²（分档 ≥ 161.54 mm²） | [题图](public/mechanics/type-033.svg) |
| 034 | 挠曲线与边界条件 | 2.2678 mrad | 2.267768595 mrad | [题图](public/mechanics/type-034.svg) |
| 035 | 中性轴与线性分布 | A · 42 MPa | 42 MPa | [题图](public/mechanics/type-035.svg) |
| 036 | 隔离横杆求斜索拉力 | D · 9.8995 kN | 9.899494937 kN | [题图](public/mechanics/type-036.svg) |
| 037 | 各向同性材料的弹性常数 | 122 GPa | 122 GPa | 无图 |
| 038 | 圆轴的强度储备 | 理论上限约为 653.45127 N·m | 653.4512719 N·m（分档 ≤ 653.45 N·m） | [题图](public/mechanics/type-038.svg) |
| 039 | 截面核心与偏心限值 | 理论上限约为 31 mm | 31 mm（分档 ≤ 31 mm） | [题图](public/mechanics/type-039.svg) |
| 040 | 节点平衡与拉杆选型 | 理论下限约为 213.33334 mm² | 213.3333333 mm²（分档 ≥ 213.34 mm²） | [题图](public/mechanics/type-040.svg) |
| 041 | 挠曲线与边界条件 | C · 6.1765 mrad | 6.176470588 mrad | [题图](public/mechanics/type-041.svg) |
| 042 | 平行移轴 | C · 34560000 mm⁴ | 34560000 mm⁴ | [题图](public/mechanics/type-042.svg) |
| 043 | 轴力与偏心弯矩叠加 | B · 2.8694 MPa | 2.869405864 MPa | [题图](public/mechanics/type-043.svg) |
| 044 | 由功率求扭转角 | 0.6787 ° | 0.6786968819 ° | [题图](public/mechanics/type-044.svg) |
| 045 | 给定载荷的拉杆选型 | 理论下限约为 158.82353 mm² | 158.8235294 mm²（分档 ≥ 158.83 mm²） | [题图](public/mechanics/type-045.svg) |
| 046 | 内铰传力与隔离体 | 11.429 kN | 11.42857143 kN | [题图](public/mechanics/type-046.svg) |
| 047 | 轴向伸长量 | 0.13462 mm | 0.1346153846 mm | [题图](public/mechanics/type-047.svg) |
| 048 | 圆轴的强度储备 | 理论上限约为 936.647 N·m | 936.6470001 N·m（分档 ≤ 936.64 N·m） | [题图](public/mechanics/type-048.svg) |
| 049 | 中性轴与线性分布 | D · 40.571 MPa | 40.57099925 MPa | [题图](public/mechanics/type-049.svg) |
| 050 | 轴向刚度与位移限制 | 理论下限约为 11.5625 kN/mm | 11.5625 kN/mm（分档 ≥ 11.57 kN/mm） | [题图](public/mechanics/type-050.svg) |
| 051 | 光滑接触的法向约束 | 96.995 N | 96.99484522 N | [题图](public/mechanics/type-051.svg) · [解答图](public/mechanics/type-051-solution.svg) |
| 052 | 临界应力与适用区间 | 适用欧拉公式，临界应力约为 92.896 MPa | 92.89621452 MPa | [题图](public/mechanics/type-052.svg) |
| 053 | 双剪与挤压的比较 | 切应力 24.868 MPa，挤压应力 89.286 MPa。 | 24.86795986 MPa，89.28571429 MPa | [题图](public/mechanics/type-053.svg) |
| 054 | 弹性屈曲临界力 | 2.1838 kN | 2.183768154 kN | [题图](public/mechanics/type-054.svg) |
| 055 | 截面法与分段轴力 | 左段 -8 kN，右段 -15 kN。 | -8 kN，-15 kN | [题图](public/mechanics/type-055.svg) · [解答图](public/mechanics/type-055-solution.svg) |
| 056 | 隔离横杆求斜索拉力 | 21.6 kN | 21.6 kN | [题图](public/mechanics/type-056.svg) |
| 057 | 应力圆的半径 | 24.005 MPa | 24.00520777 MPa | [题图](public/mechanics/type-057.svg) |
| 058 | 合力的两个正交分量 | A · 正确 | 13.89244399 N（与题述值相符） | [题图](public/mechanics/type-058.svg) |
| 059 | 拉扭组合的危险点 | D · 49.066 MPa | 49.06583683 MPa | [题图](public/mechanics/type-059.svg) |
| 060 | 截面法与分段轴力 | 左段 -25 kN，右段 -17 kN。 | -25 kN，-17 kN | [题图](public/mechanics/type-060.svg) · [解答图](public/mechanics/type-060-solution.svg) |
| 061 | 主应力与失效准则 | 24 MPa | 24 MPa | [题图](public/mechanics/type-061.svg) |
| 062 | 吊杆伸长与刚杆转动 | 0.042391 mm | 0.04239130435 mm | [题图](public/mechanics/type-062.svg) |
| 063 | 圆轴内的切应力梯度 | B · 9.536 MPa | 9.535954098 MPa | [题图](public/mechanics/type-063.svg) |
| 064 | 移至基准点的附加力偶 | 82 kN·m | 82 kN·m | [题图](public/mechanics/type-064.svg) |
| 065 | 无载外伸段的位移 | A · 0.23881 mm | 0.2388059701 mm | [题图](public/mechanics/type-065.svg) |
| 066 | 合力的两个正交分量 | D · 18.358 N | 18.35755975 N | [题图](public/mechanics/type-066.svg) |
| 067 | 拉伸试验的断面收缩率 | B · 45.13 % | 45.1303155 % | 无图 |
| 068 | 主应力与失效准则 | 29.8 MPa | 29.8 MPa | [题图](public/mechanics/type-068.svg) |
| 069 | 最大面内主应力 | B · 41.203 MPa | 41.20294102 MPa | [题图](public/mechanics/type-069.svg) |
| 070 | 截面法与分段轴力 | 左段 +28 kN，右段 +19 kN。 | 28 kN，19 kN | [题图](public/mechanics/type-070.svg) · [解答图](public/mechanics/type-070-solution.svg) |
| 071 | 主应力与失效准则 | 39 MPa | 39 MPa | [题图](public/mechanics/type-071.svg) |
| 072 | 圆轴内的切应力梯度 | B · 11.789 MPa | 11.78925504 MPa | [题图](public/mechanics/type-072.svg) |
| 073 | 矩形梁的中性轴切应力 | A · 2.2917 MPa | 2.291666667 MPa | [题图](public/mechanics/type-073.svg) |
| 074 | 轴向伸长量 | B · 0.30732 mm | 0.3073170732 mm | [题图](public/mechanics/type-074.svg) |
| 075 | 各向同性材料的弹性常数 | C · 126 GPa | 126 GPa | 无图 |
| 076 | 隔离横杆求斜索拉力 | 16.162 kN | 16.16244071 kN | [题图](public/mechanics/type-076.svg) |
| 077 | 斜拉力的水平投影 | 157.35 N | 157.3483097 N | [题图](public/mechanics/type-077.svg) |
| 078 | 平行力的等效作用线 | 4.4286 m | 4.428571429 m | [题图](public/mechanics/type-078.svg) |
| 079 | 应力圆的半径 | 30.401 MPa | 30.40148023 MPa | [题图](public/mechanics/type-079.svg) |
| 080 | 圆轴的强度储备 | A · 1521.7 N·m | 1521.708942 N·m（分档 ≤ 1521.7 N·m） | [题图](public/mechanics/type-080.svg) |
| 081 | 屈曲方向与柔度 | D · 202.5 | 202.5 | [题图](public/mechanics/type-081.svg) |
| 082 | 无载外伸段的位移 | B · 0.34711 mm | 0.3471085409 mm | [题图](public/mechanics/type-082.svg) |
| 083 | 斜拉力的水平投影 | A · 193.14 N | 193.137026 N | [题图](public/mechanics/type-083.svg) |
| 084 | 稳定许可压力 | 理论上限约为 1.1014931 kN | 1.101493131 kN（分档 ≤ 1.1 kN） | [题图](public/mechanics/type-084.svg) |
| 085 | 许用应力与许可载荷 | D · 83.85 kN | 83.85 kN（分档 ≤ 83.85 kN） | [题图](public/mechanics/type-085.svg) |
| 086 | 广义胡克定律 | 51 με | 51 με | [题图](public/mechanics/type-086.svg) |
| 087 | 矩形抗弯截面系数 | 183083 mm³ | 183083.3333 mm³ | [题图](public/mechanics/type-087.svg) |
| 088 | 截面惯性半径 | D · 37.528 mm | 37.5277675 mm | [题图](public/mechanics/type-088.svg) |
| 089 | 截面法与分段扭矩 | 左段 -8 N·m，右段 -15 N·m。 | -8 N·m，-15 N·m | [题图](public/mechanics/type-089.svg) · [解答图](public/mechanics/type-089-solution.svg) |
| 090 | 传动功率与扭矩 | 338.2 N·m | 338.2042541 N·m | [题图](public/mechanics/type-090.svg) |
| 091 | 从载荷到内力图 | 两端内侧剪力为 ±36 kN，跨中最大弯矩 72 kN·m。 | 36 kN，72 kN·m | [题图](public/mechanics/type-091.svg) · [解答图](public/mechanics/type-091-solution.svg) |
| 092 | 给定载荷的拉杆选型 | 理论下限约为 153.33334 mm² | 153.3333333 mm²（分档 ≥ 153.34 mm²） | [题图](public/mechanics/type-092.svg) |
| 093 | 许用应力与许可载荷 | 理论上限约为 25.65 kN | 25.65 kN（分档 ≤ 25.65 kN） | [题图](public/mechanics/type-093.svg) |
| 094 | 主应力与失效准则 | 40.596 MPa | 40.59556626 MPa | [题图](public/mechanics/type-094.svg) |
| 095 | 圆轴的强度储备 | 理论上限约为 2040.5869 N·m | 2040.586951 N·m（分档 ≤ 2040.58 N·m） | [题图](public/mechanics/type-095.svg) |
| 096 | 稳定许可压力 | 理论上限约为 3.9198619 kN | 3.919861975 kN（分档 ≤ 3.91 kN） | [题图](public/mechanics/type-096.svg) |
| 097 | 合力的两个正交分量 | 27.295 N | 27.29468813 N | [题图](public/mechanics/type-097.svg) |
| 098 | 无载外伸段的位移 | 0.20663 mm | 0.2066326531 mm | [题图](public/mechanics/type-098.svg) |
| 099 | 分段变形的累加 | 0.22 mm | 0.22 mm | [题图](public/mechanics/type-099.svg) |
| 100 | 屈曲方向与柔度 | 341.54 | 341.5384615 | [题图](public/mechanics/type-100.svg) |
| 101 | 断后伸长率 | C · 15.484 % | 15.48387097 % | 无图 |
| 102 | 斜拉力的水平投影 | 228.92 N | 228.922486 N | [题图](public/mechanics/type-102.svg) |
| 103 | 工程应力与抗拉强度 | A · 51.02 MPa | 51.02040816 MPa | 无图 |
| 104 | 平行移轴 | D · 64026667 mm⁴ | 64026666.67 mm⁴ | [题图](public/mechanics/type-104.svg) |
| 105 | 挠曲线与边界条件 | A · 12.935 mrad | 12.93485342 mrad | [题图](public/mechanics/type-105.svg) |
| 106 | 线应变与胡克定律 | A · 正确 | 254.9019608 με（与题述值相符） | [题图](public/mechanics/type-106.svg) |
| 107 | 矩形梁的中性轴切应力 | A · 2.2959 MPa | 2.295918367 MPa | [题图](public/mechanics/type-107.svg) |
| 108 | 挠曲线与边界条件 | A · 15 mm | 15 mm | [题图](public/mechanics/type-108.svg) |
| 109 | 临界应力与适用区间 | C · 74.099 MPa | 74.09918027 MPa | [题图](public/mechanics/type-109.svg) |
| 110 | 圆轴的强度储备 | 理论上限约为 2344.7842 N·m | 2344.784226 N·m（分档 ≤ 2344.78 N·m） | [题图](public/mechanics/type-110.svg) |
| 111 | 正应力与切应力校核 | 正应力 16.274 MPa，切应力 0.31191 MPa。 | 16.27352675 MPa，0.3119092628 MPa | [题图](public/mechanics/type-111.svg) |
| 112 | 应力圆的半径 | D · 36.8 MPa | 36.80013587 MPa | [题图](public/mechanics/type-112.svg) |
| 113 | 中板的承压投影面积 | C · 80.882 MPa | 80.88235294 MPa | [题图](public/mechanics/type-113.svg) |
| 114 | 各向同性材料的弹性常数 | 128 GPa | 128 GPa | 无图 |
| 115 | 不同半径处的切应力 | 两点切应力的绝对值之比为 3:1。 | 3∶1 | [题图](public/mechanics/type-115.svg) |
| 116 | 光滑接触的法向约束 | B · 138.59 N | 138.5929291 N | [题图](public/mechanics/type-116.svg) · [解答图](public/mechanics/type-116-solution.svg) |
| 117 | 力矩的垂直分量 | A · 17 N·m | 17 N·m | [题图](public/mechanics/type-117.svg) |
| 118 | 由端载反求截面高度 | 理论下限约为 174.16468 mm | 174.164673 mm（分档 ≥ 174.17 mm） | [题图](public/mechanics/type-118.svg) |
| 119 | 逆向求力偶臂 | 0.9 m | 0.9 m | [题图](public/mechanics/type-119.svg) |
| 120 | 合力的两个正交分量 | 36.235 N | 36.23534186 N | [题图](public/mechanics/type-120.svg) |
| 121 | 轴力与偏心弯矩叠加 | A · 3.1103 MPa | 3.110301927 MPa | [题图](public/mechanics/type-121.svg) |
| 122 | 屈曲方向与柔度 | 313.33 | 313.3333333 | [题图](public/mechanics/type-122.svg) |
| 123 | 强度和转角双重限制 | A · 3053.6 N·m | 3053.628059 N·m（分档 ≤ 3053.62 N·m） | [题图](public/mechanics/type-123.svg) |
| 124 | 各向同性材料的弹性常数 | 130 GPa | 130 GPa | 无图 |
| 125 | 轴段扭转变形 | 4.0664 mrad | 4.066415422 mrad | [题图](public/mechanics/type-125.svg) |
| 126 | 稳定许可压力 | 理论上限约为 3.4860426 kN | 3.486042645 kN（分档 ≤ 3.48 kN） | [题图](public/mechanics/type-126.svg) |
| 127 | 挠曲线与边界条件 | D · 24.103 mm | 24.1027027 mm | [题图](public/mechanics/type-127.svg) |
| 128 | 力矩的垂直分量 | 23 N·m | 23 N·m | [题图](public/mechanics/type-128.svg) |
| 129 | 内铰传力与隔离体 | 14.667 kN | 14.66666667 kN | [题图](public/mechanics/type-129.svg) |
| 130 | 非对称截面的控制边缘 | 157.47 MPa | 157.4727213 MPa | [题图](public/mechanics/type-130.svg) |
| 131 | 正应力与切应力校核 | 正应力 23.213 MPa，切应力 1.5089 MPa。 | 23.21347292 MPa，1.50887574 MPa | [题图](public/mechanics/type-131.svg) |
| 132 | 轴力与偏心弯矩叠加 | D · 3.2028 MPa | 3.202848482 MPa | [题图](public/mechanics/type-132.svg) |
| 133 | 挠曲线与边界条件 | 14.361 mrad | 14.36146435 mrad | [题图](public/mechanics/type-133.svg) |
| 134 | 最大面内主应力 | 60 MPa | 60 MPa | [题图](public/mechanics/type-134.svg) |
| 135 | 挠曲线与边界条件 | B · 22.103 mrad | 22.10306407 mrad | [题图](public/mechanics/type-135.svg) |
| 136 | 截面法与分段扭矩 | 左段 -25 N·m，右段 -17 N·m。 | -25 N·m，-17 N·m | [题图](public/mechanics/type-136.svg) · [解答图](public/mechanics/type-136-solution.svg) |
| 137 | 轴向刚度与位移限制 | 理论下限约为 11.388889 kN/mm | 11.38888889 kN/mm（分档 ≥ 11.39 kN/mm） | [题图](public/mechanics/type-137.svg) |
| 138 | 由弯矩峰值校核强度 | 14.48 MPa | 14.47950008 MPa | [题图](public/mechanics/type-138.svg) |
| 139 | 断后伸长率 | B · 15.882 % | 15.88235294 % | 无图 |
| 140 | 中性轴与线性分布 | A · 正确 | 30.22222222 MPa（与题述值相符） | [题图](public/mechanics/type-140.svg) |
| 141 | 中性轴与线性分布 | A · 正确 | 27.83203125 MPa（与题述值相符） | [题图](public/mechanics/type-141.svg) |
| 142 | 截面法与分段扭矩 | 左段 +28 N·m，右段 +19 N·m。 | 28 N·m，19 N·m | [题图](public/mechanics/type-142.svg) · [解答图](public/mechanics/type-142-solution.svg) |
| 143 | 平行力的等效作用线 | 3.5385 m | 3.538461538 m | [题图](public/mechanics/type-143.svg) |
| 144 | 无载外伸段的位移 | C · 0.77419 mm | 0.7741935484 mm | [题图](public/mechanics/type-144.svg) |
| 145 | 挠曲线与边界条件 | 45.996 mm | 45.995671 mm | [题图](public/mechanics/type-145.svg) |
| 146 | 弹性屈曲临界力 | D · 2.1664 kN | 2.166357626 kN | [题图](public/mechanics/type-146.svg) |
| 147 | 吊杆伸长与刚杆转动 | 0.047115 mm | 0.04711538462 mm | [题图](public/mechanics/type-147.svg) |
| 148 | 隔离横杆求斜索拉力 | 18 kN | 18 kN | [题图](public/mechanics/type-148.svg) |
| 149 | 单载荷下的内力图 | 剪力由 9.9 跳至 −1.1 kN，弯矩峰值 9.9 kN·m。 | 9.9 kN，-1.1 kN，9.9 kN·m | [题图](public/mechanics/type-149.svg) · [解答图](public/mechanics/type-149-solution.svg) |
| 150 | 双向弯曲角点校核 | B · 90.372 MPa | 90.37248117 MPa | [题图](public/mechanics/type-150.svg) |
| 151 | 销钉双剪 | A · 23.579 MPa | 23.57851009 MPa | [题图](public/mechanics/type-151.svg) |
| 152 | 主应力与失效准则 | 40 MPa | 40 MPa | [题图](public/mechanics/type-152.svg) |
| 153 | 从载荷到内力图 | 两端内侧剪力为 ±78 kN，跨中最大弯矩 234 kN·m。 | 78 kN，234 kN·m | [题图](public/mechanics/type-153.svg) · [解答图](public/mechanics/type-153-solution.svg) |
| 154 | 隔离横杆求斜索拉力 | 24.513 kN | 24.51303508 kN | [题图](public/mechanics/type-154.svg) |
| 155 | 节点平衡与拉杆选型 | 理论下限约为 209.52381 mm² | 209.5238095 mm²（分档 ≥ 209.53 mm²） | [题图](public/mechanics/type-155.svg) |
| 156 | 内铰传力与隔离体 | 16.8 kN | 16.8 kN | [题图](public/mechanics/type-156.svg) |
| 157 | 临界应力与适用区间 | 适用欧拉公式，临界应力约为 51.504 MPa | 51.50398968 MPa | [题图](public/mechanics/type-157.svg) |
| 158 | 斜拉力的水平投影 | 336.27 N | 336.2689245 N | [题图](public/mechanics/type-158.svg) |
| 159 | 圆轴内的切应力梯度 | C · 6.9941 MPa | 6.99411371 MPa | [题图](public/mechanics/type-159.svg) |
| 160 | 应力圆的半径 | B · 43.2 MPa | 43.20011574 MPa | [题图](public/mechanics/type-160.svg) |
| 161 | 传动功率与扭矩 | 369.65 N·m | 369.6501904 N·m | [题图](public/mechanics/type-161.svg) |
| 162 | 双剪与挤压的比较 | 切应力 22.925 MPa，挤压应力 68.421 MPa。 | 22.92536576 MPa，68.42105263 MPa | [题图](public/mechanics/type-162.svg) |
| 163 | 固定端约束与热应力 | D · 38.4 MPa | 38.4 MPa | [题图](public/mechanics/type-163.svg) |
| 164 | 弹性屈曲临界力 | 2.137 kN | 2.13703065 kN | [题图](public/mechanics/type-164.svg) |
| 165 | 弹性屈曲临界力 | A · 8.4826 kN | 8.482566801 kN | [题图](public/mechanics/type-165.svg) |
| 166 | 销钉双剪 | C · 22.282 MPa | 22.28169203 MPa | [题图](public/mechanics/type-166.svg) |
| 167 | 轴向伸长量 | 0.15882 mm | 0.1588235294 mm | [题图](public/mechanics/type-167.svg) |
| 168 | 截面法与分段扭矩 | 左段 -31 N·m，右段 -21 N·m。 | -31 N·m，-21 N·m | [题图](public/mechanics/type-168.svg) · [解答图](public/mechanics/type-168-solution.svg) |
| 169 | 矩形抗弯截面系数 | D · 486000 mm³ | 486000 mm³ | [题图](public/mechanics/type-169.svg) |
| 170 | 稳定许可压力 | 理论上限约为 0.93483741 kN | 0.9348374117 kN（分档 ≤ 0.93 kN） | [题图](public/mechanics/type-170.svg) |
| 171 | 由弯矩峰值校核强度 | 51.658 MPa | 51.65816327 MPa | [题图](public/mechanics/type-171.svg) |
| 172 | 非对称截面的控制边缘 | 237.77 MPa | 237.7749287 MPa | [题图](public/mechanics/type-172.svg) |
| 173 | 各向同性材料的弹性常数 | 134 GPa | 134 GPa | 无图 |
| 174 | 截面法与分段轴力 | 左段 -31 kN，右段 -21 kN。 | -31 kN，-21 kN | [题图](public/mechanics/type-174.svg) · [解答图](public/mechanics/type-174-solution.svg) |
| 175 | 圆轴的强度储备 | 理论上限约为 4939.0863 N·m | 4939.086306 N·m（分档 ≤ 4939.08 N·m） | [题图](public/mechanics/type-175.svg) |
| 176 | 挠曲线与边界条件 | C · 26.496 mrad | 26.49648241 mrad | [题图](public/mechanics/type-176.svg) |
| 177 | 轴向刚度与位移限制 | 理论下限约为 11.31579 kN/mm | 11.31578947 kN/mm（分档 ≥ 11.32 kN/mm） | [题图](public/mechanics/type-177.svg) |
| 178 | 力矩的垂直分量 | A · 29.9 N·m | 29.9 N·m | [题图](public/mechanics/type-178.svg) |
| 179 | 截面法与分段轴力 | 左段 -12 kN，右段 -23 kN。 | -12 kN，-23 kN | [题图](public/mechanics/type-179.svg) · [解答图](public/mechanics/type-179-solution.svg) |
| 180 | 轴段扭转变形 | 3.2161 mrad | 3.216136273 mrad | [题图](public/mechanics/type-180.svg) |
| 181 | 单载荷下的内力图 | 剪力由 11.786 跳至 −3.2143 kN，弯矩峰值 35.357 kN·m。 | 11.78571429 kN，-3.214285714 kN，35.35714286 kN·m | [题图](public/mechanics/type-181.svg) · [解答图](public/mechanics/type-181-solution.svg) |
| 182 | 许用应力与许可载荷 | 理论上限约为 33.35 kN | 33.35 kN（分档 ≤ 33.35 kN） | [题图](public/mechanics/type-182.svg) |
| 183 | 工程应力与抗拉强度 | A · 50.909 MPa | 50.90909091 MPa | 无图 |
| 184 | 非对称截面的控制边缘 | 257.55 MPa | 257.5549451 MPa | [题图](public/mechanics/type-184.svg) |
| 185 | 截面法与分段轴力 | 左段 +13 kN，右段 +25 kN。 | 13 kN，25 kN | [题图](public/mechanics/type-185.svg) · [解答图](public/mechanics/type-185-solution.svg) |
| 186 | 主应力与失效准则 | C · 47 MPa | 47 MPa | [题图](public/mechanics/type-186.svg) |
| 187 | 从载荷到内力图 | 两端内侧剪力为 ±136 kN，跨中最大弯矩 544 kN·m。 | 136 kN，544 kN·m | [题图](public/mechanics/type-187.svg) · [解答图](public/mechanics/type-187-solution.svg) |
| 188 | 隔离横杆求斜索拉力 | 25.714 kN | 25.71428571 kN | [题图](public/mechanics/type-188.svg) |
| 189 | 强度和转角双重限制 | B · 6156.1 N·m | 6156.114168 N·m（分档 ≤ 6156.11 N·m） | [题图](public/mechanics/type-189.svg) |
| 190 | 由弯矩峰值校核强度 | 10.876 MPa | 10.87576785 MPa | [题图](public/mechanics/type-190.svg) |
| 191 | 圆轴的强度储备 | 理论上限约为 6842.6369 N·m | 6842.636985 N·m（分档 ≤ 6842.63 N·m） | [题图](public/mechanics/type-191.svg) |
| 192 | 移至基准点的附加力偶 | 217 kN·m | 217 kN·m | [题图](public/mechanics/type-192.svg) |
| 193 | 截面法与分段轴力 | 左段 -14 kN，右段 -27 kN。 | -14 kN，-27 kN | [题图](public/mechanics/type-193.svg) · [解答图](public/mechanics/type-193-solution.svg) |
| 194 | 固定端约束与热应力 | A · 正确 | 48 MPa（与题述值相符） | [题图](public/mechanics/type-194.svg) |
| 195 | 矩形梁的中性轴切应力 | A · 2.0776 MPa | 2.077562327 MPa | [题图](public/mechanics/type-195.svg) |
| 196 | 稳定许可压力 | 理论上限约为 3.3366883 kN | 3.336688395 kN（分档 ≤ 3.33 kN） | [题图](public/mechanics/type-196.svg) |
| 197 | 线应变与胡克定律 | 263.16 με | 263.1578947 με | [题图](public/mechanics/type-197.svg) |
| 198 | 截面法与分段扭矩 | 左段 -12 N·m，右段 -23 N·m。 | -12 N·m，-23 N·m | [题图](public/mechanics/type-198.svg) · [解答图](public/mechanics/type-198-solution.svg) |
| 199 | 轴段扭转变形 | 2.7414 mrad | 2.741408204 mrad | [题图](public/mechanics/type-199.svg) |
| 200 | 最大面内主应力 | D · 69.4 MPa | 69.40043103 MPa | [题图](public/mechanics/type-200.svg) |
| 201 | 剪力图的斜率和面积 | 14 kN·m | 14 kN·m | [题图](public/mechanics/type-201.svg) |
| 202 | 稳定许可压力 | 理论上限约为 1.0334632 kN | 1.033463293 kN（分档 ≤ 1.03 kN） | [题图](public/mechanics/type-202.svg) |
| 203 | 吊杆伸长与刚杆转动 | 0.01689 mm | 0.01688951443 mm | [题图](public/mechanics/type-203.svg) |
| 204 | 圆轴的强度储备 | 理论上限约为 8386.026 N·m | 8386.026058 N·m（分档 ≤ 8386.02 N·m） | [题图](public/mechanics/type-204.svg) |
| 205 | 平行力的等效作用线 | 4.5625 m | 4.5625 m | [题图](public/mechanics/type-205.svg) |
| 206 | 分段变形的累加 | 0.275 mm | 0.275 mm | [题图](public/mechanics/type-206.svg) |
| 207 | 挠曲线与边界条件 | D · 33.701 mrad | 33.70072993 mrad | [题图](public/mechanics/type-207.svg) |
| 208 | 隔离横杆求斜索拉力 | A · 20.113 kN | 20.11325955 kN | [题图](public/mechanics/type-208.svg) |
| 209 | 两端固定轴的扭矩分配 | B · 147.3 N·m | 147.3015873 N·m | [题图](public/mechanics/type-209.svg) |
| 210 | 挠曲线与边界条件 | 72.483 mm | 72.48301887 mm | [题图](public/mechanics/type-210.svg) |
| 211 | 中性轴与线性分布 | D · 20.25 MPa | 20.25 MPa | [题图](public/mechanics/type-211.svg) |
| 212 | 移至基准点的附加力偶 | 373 kN·m | 373 kN·m | [题图](public/mechanics/type-212.svg) |
| 213 | 截面法与分段轴力 | 左段 -43 kN，右段 -29 kN。 | -43 kN，-29 kN | [题图](public/mechanics/type-213.svg) · [解答图](public/mechanics/type-213-solution.svg) |
| 214 | 截面法与分段扭矩 | 左段 +13 N·m，右段 +25 N·m。 | 13 N·m，25 N·m | [题图](public/mechanics/type-214.svg) · [解答图](public/mechanics/type-214-solution.svg) |
| 215 | 斜截面应力变换 | 48 MPa | 48 MPa | [题图](public/mechanics/type-215.svg) |
| 216 | 固定端约束与热应力 | A · 正确 | 57.6 MPa（与题述值相符） | [题图](public/mechanics/type-216.svg) |
| 217 | 中性轴与线性分布 | 18.788 MPa | 18.78846777 MPa | [题图](public/mechanics/type-217.svg) |
| 218 | 最大面内主应力 | C · 78.802 MPa | 78.80151513 MPa | [题图](public/mechanics/type-218.svg) |
| 219 | 弹性屈曲临界力 | C · 8.192 kN | 8.191993066 kN | [题图](public/mechanics/type-219.svg) |
| 220 | 平行力的等效作用线 | C · 3.5714 m | 3.571428571 m | [题图](public/mechanics/type-220.svg) |
| 221 | 矩形梁的中性轴切应力 | A · 1.9215 MPa | 1.921487603 MPa | [题图](public/mechanics/type-221.svg) |
| 222 | 剪力图的斜率和面积 | 28.125 kN·m | 28.125 kN·m | [题图](public/mechanics/type-222.svg) |
| 223 | 由功率求扭转角 | 0.11125 ° | 0.1112542901 ° | [题图](public/mechanics/type-223.svg) |
| 224 | 弹性屈曲临界力 | 2.0288 kN | 2.028752016 kN | [题图](public/mechanics/type-224.svg) |
| 225 | 轴力与偏心弯矩叠加 | B · 3.2799 MPa | 3.279883382 MPa | [题图](public/mechanics/type-225.svg) |
| 226 | 剪力图的斜率和面积 | A · 正确 | 49.5 kN·m（与题述值相符） | [题图](public/mechanics/type-226.svg) |
| 227 | 双剪与挤压的比较 | 切应力 21.654 MPa，挤压应力 59.524 MPa。 | 21.65373375 MPa，59.52380952 MPa | [题图](public/mechanics/type-227.svg) |
| 228 | 稳定许可压力 | 理论上限约为 4.0185578 kN | 4.018557873 kN（分档 ≤ 4.01 kN） | [题图](public/mechanics/type-228.svg) |
| 229 | 轴力与偏心弯矩叠加 | 3.4688 MPa | 3.46883138 MPa | [题图](public/mechanics/type-229.svg) |
| 230 | 主应力与失效准则 | B · 59 MPa | 59 MPa | [题图](public/mechanics/type-230.svg) |
| 231 | 斜拉力的水平投影 | 443.61 N | 443.6084006 N | [题图](public/mechanics/type-231.svg) |
| 232 | 挠曲线与边界条件 | 78.134 mm | 78.13409611 mm | [题图](public/mechanics/type-232.svg) |
| 233 | 单载荷下的内力图 | 剪力由 16.889 跳至 −2.1111 kN，弯矩峰值 33.778 kN·m。 | 16.88888889 kN，-2.111111111 kN，33.77777778 kN·m | [题图](public/mechanics/type-233.svg) · [解答图](public/mechanics/type-233-solution.svg) |
| 234 | 各向同性材料的弹性常数 | B · 错误 | 138 GPa（与题述值不符） | 无图 |
| 235 | 应力圆的半径 | 56.002 MPa | 56.0022321 MPa | [题图](public/mechanics/type-235.svg) |
| 236 | 挠曲线与边界条件 | A · 44 mrad | 44 mrad | [题图](public/mechanics/type-236.svg) |
| 237 | 合力的两个正交分量 | 58.592 N | 58.5918083 N | [题图](public/mechanics/type-237.svg) |
| 238 | 剪力图的斜率和面积 | 79.625 kN·m | 79.625 kN·m | [题图](public/mechanics/type-238.svg) |
| 239 | 中板的承压投影面积 | C · 55.944 MPa | 55.94405594 MPa | [题图](public/mechanics/type-239.svg) |
| 240 | 逆向求力偶臂 | 1.5 m | 1.5 m | [题图](public/mechanics/type-240.svg) |
| 241 | 线应变与胡克定律 | 260.87 με | 260.8695652 με | [题图](public/mechanics/type-241.svg) |
| 242 | 给定载荷的拉杆选型 | 理论下限约为 156 mm² | 156 mm²（分档 ≥ 156 mm²） | [题图](public/mechanics/type-242.svg) |
| 243 | 拉伸试验的断面收缩率 | C · 35.108 % | 35.10802469 % | 无图 |
| 244 | 合力偶的方向与大小 | +48 N·m，方向为逆时针。 | 48 N·m | 无图 |
| 245 | 内铰传力与隔离体 | 17 kN | 17 kN | [题图](public/mechanics/type-245.svg) |
| 246 | 最大面内主应力 | 88.203 MPa | 88.20304046 MPa | [题图](public/mechanics/type-246.svg) |
| 247 | 应力圆的半径 | 62.404 MPa | 62.40392616 MPa | [题图](public/mechanics/type-247.svg) |
| 248 | 截面核心与偏心限值 | 理论上限约为 33 mm | 33 mm（分档 ≤ 33 mm） | [题图](public/mechanics/type-248.svg) |
| 249 | 由弯矩峰值校核强度 | 33.188 MPa | 33.18786621 MPa | [题图](public/mechanics/type-249.svg) |
| 250 | 最大面内主应力 | 97.605 MPa | 97.60487787 MPa | [题图](public/mechanics/type-250.svg) |
| 251 | 节点平衡与拉杆选型 | 理论下限约为 207.40741 mm² | 207.4074074 mm²（分档 ≥ 207.41 mm²） | [题图](public/mechanics/type-251.svg) |
| 252 | 稳定许可压力 | 理论上限约为 0.88429191 kN | 0.8842919106 kN（分档 ≤ 0.88 kN） | [题图](public/mechanics/type-252.svg) |
| 253 | 隔离横杆求斜索拉力 | 36 kN | 36 kN | [题图](public/mechanics/type-253.svg) |
| 254 | 应力圆的半径 | 68.806 MPa | 68.80588638 MPa | [题图](public/mechanics/type-254.svg) |
| 255 | 断后伸长率 | C · 16.216 % | 16.21621622 % | 无图 |
| 256 | 扭转表面的斜向应变 | D · 500 με | 500 με | [题图](public/mechanics/type-256.svg) |
| 257 | 稳定许可压力 | 理论上限约为 3.1519231 kN | 3.151923153 kN（分档 ≤ 3.15 kN） | [题图](public/mechanics/type-257.svg) |
| 258 | 隔离横杆求斜索拉力 | 26.87 kN | 26.87005769 kN | [题图](public/mechanics/type-258.svg) |
| 259 | 移至基准点的附加力偶 | 475 kN·m | 475 kN·m | [题图](public/mechanics/type-259.svg) |
| 260 | 自重引起的轴向伸长 | 0.02808 mm | 0.02808 mm | [题图](public/mechanics/type-260.svg) |
| 261 | 固定端约束与热应力 | A · 正确 | 67.2 MPa（与题述值相符） | [题图](public/mechanics/type-261.svg) |
| 262 | 轴向伸长量 | 0.208 mm | 0.208 mm | [题图](public/mechanics/type-262.svg) |
| 263 | 合力的两个正交分量 | 67.535 N | 67.53517602 N | [题图](public/mechanics/type-263.svg) |
| 264 | 多余支反力的位移协调 | D · 26.738 kN | 26.7375 kN | [题图](public/mechanics/type-264.svg) |
| 265 | 主应力与失效准则 | 58.924 MPa | 58.92367945 MPa | [题图](public/mechanics/type-265.svg) |
| 266 | 弹性屈曲临界力 | B · 1.9502 kN | 1.950221051 kN | [题图](public/mechanics/type-266.svg) |
| 267 | 工程应力与抗拉强度 | 50.82 MPa | 50.81967213 MPa | 无图 |
| 268 | 吊杆伸长与刚杆转动 | 0.081 mm | 0.081 mm | [题图](public/mechanics/type-268.svg) |
| 269 | 轴力与偏心弯矩叠加 | C · 3.3434 MPa | 3.343378846 MPa | [题图](public/mechanics/type-269.svg) |
| 270 | 轴力与偏心弯矩叠加 | 3.5111 MPa | 3.511093019 MPa | [题图](public/mechanics/type-270.svg) |
| 271 | 截面惯性半径 | 43.301 mm | 43.30127019 mm | [题图](public/mechanics/type-271.svg) |
| 272 | 轴力与偏心弯矩叠加 | 3.5228 MPa | 3.522837707 MPa | [题图](public/mechanics/type-272.svg) |
| 273 | 最大面内主应力 | 107.01 MPa | 107.0069441 MPa | [题图](public/mechanics/type-273.svg) |
| 274 | 斜拉力的水平投影 | 550.94 N | 550.9448074 N | [题图](public/mechanics/type-274.svg) |
| 275 | 挠曲线与边界条件 | A · 132.17 mm | 132.1734454 mm | [题图](public/mechanics/type-275.svg) |
| 276 | 内铰传力与隔离体 | 28.571 kN | 28.57142857 kN | [题图](public/mechanics/type-276.svg) |
| 277 | 隔离横杆求斜索拉力 | 50.4 kN | 50.4 kN | [题图](public/mechanics/type-277.svg) |
| 278 | 轴力与偏心弯矩叠加 | 3.5294 MPa | 3.529378144 MPa | [题图](public/mechanics/type-278.svg) |
| 279 | 由功率求扭转角 | 0.097161 ° | 0.09716127736 ° | [题图](public/mechanics/type-279.svg) |
| 280 | 隔离横杆求斜索拉力 | 35.557 kN | 35.55736957 kN | [题图](public/mechanics/type-280.svg) |
| 281 | 应力圆的半径 | 75.208 MPa | 75.20804478 MPa | [题图](public/mechanics/type-281.svg) |
| 282 | 分段变形的累加 | 0.33056 mm | 0.3305555556 mm | [题图](public/mechanics/type-282.svg) |
| 283 | 内铰传力与隔离体 | 30.667 kN | 30.66666667 kN | [题图](public/mechanics/type-283.svg) |
| 284 | 屈曲方向与柔度 | A · 110.83 | 110.8333333 | [题图](public/mechanics/type-284.svg) |
| 285 | 截面法与分段扭矩 | 左段 -14 N·m，右段 -27 N·m。 | -14 N·m，-27 N·m | [题图](public/mechanics/type-285.svg) · [解答图](public/mechanics/type-285-solution.svg) |
| 286 | 力矩的垂直分量 | 66.5 N·m | 66.5 N·m | [题图](public/mechanics/type-286.svg) |
| 287 | 传动功率与扭矩 | 397.89 N·m | 397.8873577 N·m | [题图](public/mechanics/type-287.svg) |
| 288 | 许用应力与许可载荷 | 理论上限约为 154.35 kN | 154.35 kN（分档 ≤ 154.35 kN） | [题图](public/mechanics/type-288.svg) |
| 289 | 轴向伸长量 | 0.23276 mm | 0.2327586207 mm | [题图](public/mechanics/type-289.svg) |
| 290 | 圆轴的强度储备 | 理论上限约为 14600.159 N·m | 14600.15916 N·m（分档 ≤ 14600.15 N·m） | [题图](public/mechanics/type-290.svg) |
| 291 | 轴向伸长量 | A · 0.60674 mm | 0.606741573 mm | [题图](public/mechanics/type-291.svg) |
| 292 | 固定端约束与热应力 | C · 76.8 MPa | 76.8 MPa | [题图](public/mechanics/type-292.svg) |
| 293 | 拉扭组合的危险点 | D · 59.405 MPa | 59.40511651 MPa | [题图](public/mechanics/type-293.svg) |
| 294 | 截面法与分段扭矩 | 左段 -43 N·m，右段 -29 N·m。 | -43 N·m，-29 N·m | [题图](public/mechanics/type-294.svg) · [解答图](public/mechanics/type-294-solution.svg) |
| 295 | 最大面内主应力 | B · 错误 | 116.4091831 MPa（与题述值不符） | [题图](public/mechanics/type-295.svg) |
| 296 | 吊杆伸长与刚杆转动 | 0.0793 mm | 0.07930029155 mm | [题图](public/mechanics/type-296.svg) |
| 297 | 斜拉力的水平投影 | 586.72 N | 586.7232072 N | [题图](public/mechanics/type-297.svg) |
| 298 | 非对称截面的控制边缘 | 316.3 MPa | 316.2956677 MPa | [题图](public/mechanics/type-298.svg) |
| 299 | 平行移轴 | D · 109226667 mm⁴ | 109226666.7 mm⁴ | [题图](public/mechanics/type-299.svg) |
| 300 | 平行力的等效作用线 | D · 4.6 m | 4.6 m | [题图](public/mechanics/type-300.svg) |
| 301 | 力矩的垂直分量 | C · 77.9 N·m | 77.9 N·m | [题图](public/mechanics/type-301.svg) |
| 302 | 非对称截面的控制边缘 | 335.69 MPa | 335.6949094 MPa | [题图](public/mechanics/type-302.svg) |
| 303 | 截面法与分段扭矩 | 左段 +46 N·m，右段 +31 N·m。 | 46 N·m，31 N·m | [题图](public/mechanics/type-303.svg) · [解答图](public/mechanics/type-303-solution.svg) |
| 304 | 合力的两个正交分量 | 80.951 N | 80.95060222 N | [题图](public/mechanics/type-304.svg) |
