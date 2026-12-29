import type { Question } from "../schema";

export type RecallItem = Pick<
  Question,
  "id" | "stem" | "options" | "answer" | "explanation" | "topicIds" | "difficulty"
> & {
  type: "single" | "blank" | "calculation";
  title: string;
  page: number;
};
