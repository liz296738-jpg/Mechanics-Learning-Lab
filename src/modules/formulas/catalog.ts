import { statics } from "./data/statics";
import { equilibrium } from "./data/equilibrium";
import { axial } from "./data/axial";
import { connections } from "./data/connections";
import { torsion } from "./data/torsion";
import { beamForces } from "./data/beamForces";
import { beamStress } from "./data/beamStress";
import { deflection } from "./data/deflection";
import { stressState } from "./data/stressState";
import { combined } from "./data/combined";
import { stability } from "./data/stability";
import { geometry } from "./data/geometry";
import { profiles } from "./data/profiles";

export type FormulaCard = {
  id: string;
  chapter: string;
  title: string;
  prompt: string;
  formula: string;
  condition: string;
  hint: string;
  pages: string;
  status: "unverified";
};

export type FormulaDraft = Omit<FormulaCard, "chapter" | "status">;

// 页码指现用讲义。逐卡使用稳定 ID，移动章节、调整顺序不重置复习记录。
function chapter(chapter: string, cards: FormulaDraft[]): FormulaCard[] {
  return cards.map((card) => ({ ...card, chapter, status: "unverified" }));
}

export const formulaCards: FormulaCard[] = [
  ...chapter("刚体受力分析", statics),
  ...chapter("力系的分析与计算", equilibrium),
  ...chapter("轴向拉伸和压缩", axial),
  ...chapter("剪切和挤压", connections),
  ...chapter("扭转", torsion),
  ...chapter("梁的弯曲内力", beamForces),
  ...chapter("梁的弯曲应力", beamStress),
  ...chapter("梁的弯曲变形", deflection),
  ...chapter("应力状态与强度理论", stressState),
  ...chapter("组合变形", combined),
  ...chapter("压杆稳定", stability),
  ...chapter("平面图形的几何性质", geometry),
  ...chapter("型钢表", profiles),
];
