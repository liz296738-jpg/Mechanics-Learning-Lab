import { z } from "zod";
import type { FormulaCard } from "./catalog";

const id = z
  .string()
  .min(1)
  .max(128)
  .refine((key) => !Object.hasOwn(Object.prototype, key));
const rating = z.enum(["known", "review"]);
export const recallSchema = z.strictObject({
  current: id.nullable(),
  ratings: z.record(id, rating),
});
export type Recall = z.infer<typeof recallSchema>;
export type Rating = z.infer<typeof rating>;
export type Move = "prev" | "next" | "random";

export function selectCards(
  cards: FormulaCard[],
  recall: Recall,
  chapter: string,
  reviewOnly: boolean,
  query = "",
) {
  const words = query.trim().toLowerCase().split(/\s+/);
  return cards.filter((card) => {
    if (chapter && card.chapter !== chapter) return false;
    if (reviewOnly && recall.ratings[card.id] !== "review") return false;
    if (!words[0]) return true;
    const text = [
      card.chapter,
      card.title,
      card.prompt,
      card.formula,
      card.condition,
      card.hint,
      card.pages,
    ]
      .join(" ")
      .toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

export function currentIndex(cards: FormulaCard[], current: string | null) {
  return Math.max(
    0,
    cards.findIndex((card) => card.id === current),
  );
}

/** 按稳定 ID 定位。切换筛选后若原卡不可见，从首张开始。 */
export function navigate(cards: FormulaCard[], current: string | null, move: Move, sample = 0) {
  const size = cards.length;
  if (size < 2) return cards[0]?.id ?? null;
  const index = currentIndex(cards, current);
  const step = move === "prev" ? -1 : move === "next" ? 1 : 1 + Math.floor(sample * (size - 1));
  return cards[(index + step + size) % size].id;
}

export function assess(cards: FormulaCard[], recall: Recall, value: Rating): Recall {
  const card = cards[currentIndex(cards, recall.current)];
  if (!card) return recall;
  // 先确定下一张，再移出已记住的卡片，避免待复习列表缩短时跳过一张。
  return {
    current: navigate(cards, card.id, "next"),
    ratings: { ...recall.ratings, [card.id]: value },
  };
}
