import { archive } from "../analysis/archive";
import { catalog } from "../content";
import { patterns, patternFor } from "../content/patterns";
import { isObjective, type LearningState } from "../learning";
import { localDay, targets, type DailyActivity } from "../study/daily";

const { topics, chapters } = catalog;
const topicMap = new Map(topics.map((t) => [t.id, t]));
// Rank by the number of distinct 819 exam years covering each area.
const years = new Map<string, Set<number>>();
for (const paper of archive.filter((p) => p.code === "819")) {
  for (const { topic } of paper.items) {
    const covered = years.get(topic) ?? new Set<number>();
    covered.add(paper.year);
    years.set(topic, covered);
  }
}

export function studyPlan(learning: LearningState, daily: DailyActivity) {
  const last = topicMap.get(learning.lastTopicId ?? "");
  const start = last ? topics.indexOf(last) : 0;
  const cycle = [...topics.slice(start), ...topics.slice(0, start)];
  const next = cycle.find((t) => !learning.completed.includes(t.id)) ?? last ?? topics[0];
  const toLearn =
    cycle.find((t) => !daily.topics.includes(t.id) && !learning.completed.includes(t.id)) ??
    cycle.find((t) => !daily.topics.includes(t.id)) ??
    next;

  const viewed = [last, ...daily.recent.map((id) => topicMap.get(id))];
  const recentChapters = [...new Set(viewed.map((t) => t?.chapterId).filter(Boolean))];
  const current = last?.chapterId ?? next.chapterId;
  const index = chapters.findIndex((c) => c.id === current);
  const ahead = [...chapters.slice(index + 1), ...chapters.slice(0, index)];
  const recommended = ahead.find((c) =>
    topics.some((t) => t.chapterId === c.id && !learning.completed.includes(t.id)),
  );
  const chapterIds = [
    ...new Set([
      current,
      recentChapters[1],
      recommended?.id,
      ...recentChapters,
      ...ahead.map((c) => c.id),
    ]),
  ]
    .filter(Boolean)
    .slice(0, 3);
  const preview = chapterIds.map((id) => {
    const chapter = chapters.find((c) => c.id === id)!;
    const seen = viewed.find((t) => t?.chapterId === id);
    const label = seen
      ? id === current
        ? "上次学习"
        : "最近学习"
      : id === next.chapterId
        ? "当前章节"
        : "接下来";
    return { chapter, label, href: seen ? "/topics/" + seen.id : "/course#" + id };
  });

  const answered = new Set<string>();
  const today = new Set<string>();
  for (const a of learning.attempts) {
    if (!patternFor(a.questionId)) continue;
    answered.add(a.questionId);
    if (localDay(new Date(a.at)) === daily.day) today.add(a.questionId);
  }

  const seed = Number(daily.day.replaceAll("-", ""));
  const ranked = patterns
    .map((row, i) => {
      const related = !!last && row.question.topicIds.includes(last.id);
      const wrong = learning.mistakes[row.id] && !learning.mistakes[row.id].mastered;
      const fresh = !answered.has(row.id);
      const rank = today.has(row.id)
        ? 6
        : related && fresh
          ? 0
          : wrong
            ? 1
            : fresh
              ? 2
              : related
                ? 3
                : 4;
      return {
        row,
        rank,
        frequency: years.get(row.area)?.size ?? 0,
        rotation: (i + seed * 37) % patterns.length,
      };
    })
    .sort((a, b) => a.rank - b.rank || b.frequency - a.frequency || a.rotation - b.rotation);
  const batch = ranked
    .filter(({ row }) => !today.has(row.id))
    .slice(0, Math.max(0, targets.questions - today.size))
    .map(({ row }) => row.id);
  const quick = ranked.filter(({ row }) => isObjective(row.question));
  return { last, next, toLearn, preview, answered: answered.size, today: today.size, batch, quick };
}
