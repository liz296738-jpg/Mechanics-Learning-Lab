import { focusedDrawings as priorDrawings } from "./pilot/legacy";
import earlier from "./pilot/previous-drawings.json";
import { retired } from "./retired";
import { catalog } from "./demo/catalog";
import type { Question } from "./schema";
import patternDrawings from "./patterns/drawings.json";
import manifest from "./lessons/diagrams.json";
import { focusedDrawings } from "./pilot";

type Entry = { alt: string; width: number; height: number };
export type DrawingData = Entry & { src: string };
const images: Record<string, Entry> = {
  ...manifest,
  ...priorDrawings,
  ...earlier,
  ...focusedDrawings,
  ...patternDrawings,
};

function lookup(key: string): DrawingData | undefined {
  if (Object.hasOwn(images, key)) return { ...images[key], src: "/mechanics/" + key + ".svg" };
}

export function lessonDrawing(page: number | undefined, kind: "concept" | "example" | "drill") {
  if (page) return lookup(String(page).padStart(2, "0") + "-" + kind);
}

// Only bundled questions can select paths from the compiled drawing index.
const questionImages = new Map(
  [...catalog.questions, ...retired.values()].map(({ id }) => [id, lookup(id)]),
);

for (const { id, page } of catalog.topics) {
  questionImages.set("drill-" + id, lessonDrawing(page, "drill"));
}

export function questionDrawing(q: Pick<Question, "id">) {
  return questionImages.get(q.id);
}

export function solutionDrawing(id: string) {
  return questionImages.has(id) ? lookup(id + "-solution") : undefined;
}
