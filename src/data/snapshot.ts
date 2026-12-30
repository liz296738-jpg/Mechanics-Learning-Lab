import { retired } from "@/modules/content/retired";
import { z } from "zod";
import { catalog, questionSchema, type Question } from "@/modules/content";
import { questionAtVersion } from "@/modules/content/patterns";
import { emptyLearning, learningSchema } from "@/modules/learning";

const item = z.strictObject({
  question: questionSchema,
  status: z.enum(["pending", "trial", "withdrawn"]),
});
const snapshotSchema = z.strictObject({
  version: z.literal(1),
  learning: learningSchema,
  imports: z.array(item),
  run: z
    .strictObject({
      id: z.string().uuid(),
      ids: z.array(z.string()).min(1),
      submitted: z.array(z.string().uuid()),
    })
    .nullable(),
});
export type Snapshot = z.infer<typeof snapshotSchema>;
export type LocalItem = z.infer<typeof item>;

export function initialSnapshot(): Snapshot {
  return { version: 1, learning: emptyLearning(), imports: [], run: null };
}

export function decodeSnapshot(raw: string) {
  const snapshot = snapshotSchema.parse(JSON.parse(raw));
  const ids = new Set([...retired.keys(), ...catalog.questions.map((q) => q.id)]);
  const reserved = new Set([...catalog.topics, ...catalog.papers].map((item) => item.id));
  for (const { question } of snapshot.imports) {
    if (
      ids.has(question.id) ||
      reserved.has(question.id) ||
      !question.topicIds.every((id) => catalog.topics.some((t) => t.id === id))
    ) {
      throw new Error("本机题库与当前目录冲突");
    }
    ids.add(question.id);
  }
  // A withdrawn activity must not block the rest of the local learning record.
  if (snapshot.run?.ids.some((id) => retired.has(id) || /^recall-2027-/.test(id))) snapshot.run = null;
  if (snapshot.run) {
    const { ids: queue, submitted } = snapshot.run;
    const questions = new Map(availableQuestions(snapshot.imports).map((q) => [q.id, q]));
    const attempts = new Map(snapshot.learning.attempts.map((a) => [a.id, a]));
    if (
      new Set(queue).size !== queue.length ||
      queue.some((id) => !questions.has(id)) ||
      submitted.length > queue.length ||
      submitted.some((id, i) => {
        const a = attempts.get(id);
        return (
          !a ||
          a.questionId !== queue[i] ||
          !questionAtVersion(questions.get(queue[i]), a.questionVersion)
        );
      })
    )
      throw new Error("练习会话与作答记录不符");
  }
  return snapshot;
}

export function availableQuestions(imports: LocalItem[]): Question[] {
  return [...catalog.questions, ...imports.filter((i) => i.status === "trial").map((i) => i.question)];
}

export interface StudyRepository {
  load(): Promise<Snapshot>;
  save(snapshot: Snapshot): void;
  subscribe(onChange: () => void): () => void;
}
