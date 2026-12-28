import {
  ArrowUpFromLine,
  Axis3d,
  BookOpenCheck,
  CircleDot,
  DraftingCompass,
  FoldVertical,
  GitFork,
  MoveHorizontal,
  PanelsTopLeft,
  Redo2,
  Ruler,
  Scaling,
  Sigma,
  Spline,
  SquareStack,
  type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  fundamentals: Ruler,
  statics: ArrowUpFromLine,
  equilibrium: Sigma,
  tension: MoveHorizontal,
  connections: GitFork,
  torsion: Redo2,
  flexure: Spline,
  "beam-stress": FoldVertical,
  deflection: Scaling,
  "stress-state": Axis3d,
  combined: SquareStack,
  stability: DraftingCompass,
  geometry: CircleDot,
  profiles: PanelsTopLeft,
  recap: BookOpenCheck,
};

export function ChapterIcon({ id }: { id: string }) {
  const Icon = icons[id] ?? BookOpenCheck;
  return (
    <div className="tile" aria-hidden="true">
      <Icon size={24} />
    </div>
  );
}
