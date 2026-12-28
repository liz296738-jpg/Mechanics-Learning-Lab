import { z } from "zod";

const png = z.union([z.literal(""), z.string().regex(/^data:image\/png;base64,[a-zA-Z0-9+/]+=*$/)]);
export const previewSchema = z.object({
  paper: z.string(),
  number: z.string(),
  stem: z.string().min(1),
  options: z.array(z.string()),
  figure: png,
  answer: z.string().min(1),
  steps: z.array(z.string().min(1)).min(1),
  comparison: z.string(),
  diagram: png,
  diagramMissing: z.boolean(),
});
export type Preview = z.infer<typeof previewSchema>;
