export type LessonDraft = {
  page: number;
  id: string;
  title: string;
  summary: string;
  body: string;
  formula: string;
  condition: string;
  example: string;
  steps: string[];
  mistake: string;
  exercise: [string, string, string];
};
