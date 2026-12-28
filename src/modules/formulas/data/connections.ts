import type { FormulaDraft } from "../catalog";

export const connections: FormulaDraft[] = [
  {
    id: "pin-shear",
    pages: "21",
    title: "销钉剪切",
    prompt: "直径 d 的销钉在 m 个剪切面上均分力 P，如何校核？",
    formula: "$$\n\\tau_{\\rm av}=\\frac{4P}{m\\pi d^2}\\le[\\tau]\n$$",
    condition: "各剪切面均为完整圆截面，按平均应力作实用计算。",
    hint: "双剪取 m 为 2，先分清剪切面与连接件数量。",
  },
  {
    id: "shear-hooke",
    pages: "21",
    title: "剪切胡克定律",
    prompt: "切应力、切应变和剪切模量如何联系？",
    formula: "$$\n\\tau=G\\gamma,\\qquad G=\\frac{E}{2(1+\\mu)}\n$$",
    condition: "各向同性线弹性材料，工程切应变用弧度。",
    hint: "剪切模量与弹性模量单位相同。",
  },
  {
    id: "bearing-check",
    pages: "22",
    title: "销孔挤压",
    prompt: "销轴与孔壁接触，怎样求名义挤压应力？",
    formula: "$$\n\\sigma_{\\rm bs}=\\frac{F_{\\rm bs}}{dt}\\le[\\sigma_{\\rm bs}]\n$$",
    condition: "销径 d，受压板厚 t，按圆柱接触面的投影面积计算。",
    hint: "分开检查中板和两侧板，各取自身承担的力。",
  },
  {
    id: "key-load",
    pages: "22",
    title: "平键承载",
    prompt: "平键传递扭矩 T 时，如何由圆周力求剪切和挤压应力？",
    formula:
      "$$\n\\begin{gathered}F=2|T|/d\\\\\\tau=F/(bl),\\quad\\sigma_{\\rm bs}=2F/(hl)\\end{gathered}\n$$",
    condition: "轴径 d，键宽 b、高 h、有效长度 l，受压高度按半键高估算。",
    hint: "用 mm 代入尺寸时，扭矩应换成 N·mm。",
  },
  {
    id: "fillet-weld",
    pages: "23",
    title: "角焊缝有效面积",
    prompt: "等焊脚角焊缝的计算厚度和有效面积怎样取？",
    formula: "$$\na=h\\cos45^\\circ,\\qquad A_{\\rm eff}=a\\sum_i l_{{\\rm eff},i}\n$$",
    condition: "两焊脚垂直且均为 h，采用理想三角形截面。",
    hint: "计算厚度约为焊脚的 0.7 倍，长度取有效值。",
  },
];
