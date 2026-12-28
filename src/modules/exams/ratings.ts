import type { Occurrence } from "../analysis/model";

export const ratingKey = (q: Occurrence) => "mechanics:exam-self:v1:" + q.paper.id + ":" + q.number;
export function readRating(q: Occurrence): string {
  try {
    const value = localStorage.getItem(ratingKey(q));
    return value === "已掌握" || value === "再练一次" ? value : "";
  } catch {
    return "";
  }
}
