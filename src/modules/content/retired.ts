// Read-only history for previously submitted, saved and exported exercises.
import { questions } from "./demo/questions";
import { exercises } from "./lessons";
import { focusedQuestions } from "./pilot/legacy";
import previous from "./pilot/previous-questions.json";
import { questionSchema } from "./schema";
const earlier = previous.map((q) => questionSchema.parse(q));
export const retired = new Map(
  [...questions, ...exercises, ...focusedQuestions, ...earlier].map((q) => [q.id, q]),
);
