import { z } from "zod";

export const dailyKey = "mechanics:daily:v1";
export const targets = { topics: 2, questions: 5, cards: 10 };
const ids = z.array(z.string().min(1).max(128)).max(512);
const activity = z.object({ day: z.string(), topics: ids, cards: ids, recent: ids });
export type DailyActivity = z.infer<typeof activity>;

export function localDay(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");
}

export function readDay(day: string, raw: string | null): DailyActivity {
  const empty: DailyActivity = { day, topics: [], cards: [], recent: [] };
  if (!raw) return empty;
  try {
    const data = activity.parse(JSON.parse(raw));
    const recent = [...new Set(data.recent)].slice(0, 64);
    return day === data.day
      ? { day, recent, topics: [...new Set(data.topics)], cards: [...new Set(data.cards)] }
      : { ...empty, recent };
  } catch {
    return empty;
  }
}

export function addActivity(state: DailyActivity, kind: "topics" | "cards" | "recent", id: string) {
  if (kind === "recent") {
    return { ...state, recent: [id, ...state.recent.filter((item) => item !== id)].slice(0, 64) };
  }
  return state[kind].includes(id) ? state : { ...state, [kind]: [...state[kind], id] };
}
