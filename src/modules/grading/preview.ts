import type { Question } from "@/modules/content";
import { questionAtVersion } from "@/modules/content/patterns";
import type { Attempt } from "@/modules/learning";

// Only currently available questions can enter the preview.
export function fromAttempt(
  id: string,
  attempts: readonly Attempt[],
  available: readonly Question[],
  withdrawn: readonly string[],
): { error: string } | { question: Question; answer: string } {
  const attempt = attempts.find((a) => a.id === id);
  if (!attempt) return { error: "本机找不到这次作答" } as const;
  if (withdrawn.includes(attempt.questionId)) return { error: "该题已撤回" } as const;
  const current = available.find((q) => q.id === attempt.questionId);
  const question = questionAtVersion(current, attempt.questionVersion);
  if (!question) return { error: "原题版本已不可用" } as const;
  return { question, answer: attempt.answer.join("、") };
}

export function looksSensitive(text: string) {
  return /(?:\bsk-[\w-]{8,}|(?:api[_ -]?key|authorization)\s*[:=]|bearer\s+\S+)/i.test(text);
}

// This allowlist is a local display model. There is deliberately no client or transport.
export function previewPayload(source: Pick<Question, "stem" | "options">, answer: string) {
  const stem = source.stem.trim();
  const solution = answer.trim();
  if (!stem || !solution || [stem, ...source.options, solution].some(looksSensitive)) return null;
  return {
    stem,
    options: source.options.map((option, i) => `${String.fromCharCode(65 + i)}. ${option}`),
    solution,
  };
}
