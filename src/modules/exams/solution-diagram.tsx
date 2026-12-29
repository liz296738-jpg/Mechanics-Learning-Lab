import { Drawing } from "@/components/drawing";
import { solutionDrawing, type DrawingData } from "../content/diagrams";

const solutions = new Map<string, DrawingData>([
  [
    "recall-2027-calc-1",
    {
      src: "/recall/2027/solution-1.svg",
      alt: "隔离 BC 杆与 ABC 整体的受力图",
      width: 800,
      height: 616,
    },
  ],
  [
    "recall-2027-calc-3",
    { src: "/recall/2027/solution-3.svg", alt: "阶梯圆轴外力偶矩矢量和扭矩图", width: 800, height: 434 },
  ],
  [
    "recall-2027-calc-4",
    {
      src: "/recall/2027/solution-4.svg",
      alt: "外伸梁的支反力、剪力图与弯矩图",
      width: 860,
      height: 718,
    },
  ],
]);

export function SolutionDiagram({ id }: { id: string }) {
  const image = solutions.get(id) ?? solutionDrawing(id);
  return image ? <Drawing label="解答图" image={image} /> : null;
}
