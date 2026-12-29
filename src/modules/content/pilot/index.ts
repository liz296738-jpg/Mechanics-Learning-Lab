import { beamQuestions, beamDrawings } from "./beam";
import { shaftQuestions, shaftDrawings } from "./shaft";
import { columnQuestions, columnDrawings } from "./column";

export const focusSets = [
  {
    id: "beam",
    label: "梁的内力",
    title: "剪力图与弯矩图",
    titles: [
      "悬臂梁截面的内力方向",
      "集中力处的剪力与弯矩跳量",
      "局部均布载荷的合力与力臂",
      "由剪力面积判断弯矩极值",
      "集中力偶两侧的截面内力",
      "双集中力简支梁内力图",
      "三角形载荷下的弯矩峰值",
      "外伸梁反弯点与内力图",
      "集中力偶与均布载荷叠加",
      "双轮移动载荷的最大弯矩",
    ],
    questions: beamQuestions,
  },
  {
    id: "shaft",
    label: "圆轴组合",
    title: "圆轴拉扭与弯扭组合",
    titles: [
      "拉扭圆轴的危险点",
      "扭矩反向与弯曲中性轴",
      "恒定拉力下的许可扭矩",
      "空心圆轴的相当应力",
      "悬臂轴的弯扭强度",
      "反向力偶与分段扭矩",
      "双向弯曲下的轴径选择",
      "拉弯扭叠加与两种强度校核",
      "阶梯轴的危险截面切换",
      "齿轮轴的许可切向力",
    ],
    questions: shaftQuestions,
  },
  {
    id: "column",
    label: "压杆稳定",
    title: "压杆稳定",
    titles: [
      "直径与杆长同步加倍",
      "两铰杆的第一阶屈曲",
      "固定自由杆的临界压力",
      "矩形截面的屈曲方向",
      "圆杆临界应力公式的选择",
      "双杆托架的许可外载",
      "按稳定要求选择杆长",
      "移动荷载的许可位置",
      "单向侧撑与控制平面",
      "圆管的最小可选壁厚",
    ],
    questions: columnQuestions,
  },
] as const;

export type FocusSet = (typeof focusSets)[number];
export const focusedQuestions = focusSets.flatMap((set) => set.questions);
export const focusedDrawings = { ...beamDrawings, ...shaftDrawings, ...columnDrawings };
const byId = new Map(focusSets.flatMap((set) => set.questions.map((q) => [q.id, set] as const)));

export function focusFor(id: string) {
  return byId.get(id);
}

export function focusUrl(set: FocusSet) {
  return "/practice?focus=" + set.id;
}

export function focusRun(ids: readonly string[]) {
  const set = ids.length ? focusFor(ids[0]) : undefined;
  return set && ids.every((id) => focusFor(id) === set) ? set : undefined;
}
