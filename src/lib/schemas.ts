import { z } from "zod";

export const generateBodySchema = z.object({
  notes: z
    .string()
    .min(10, "Paste or upload at least a bit of study notes first")
    .max(80_000, "Notes too long (max ~80k characters). Paste a chapter section instead of the whole book."),
  mode: z.enum(["quiz", "concepts", "revision", "summary", "explain", "plan"], {
    errorMap: () => ({ message: "Pick a generation mode (quiz, concepts, etc.)" }),
  }),
  term: z.string().max(200).optional(),
  count: z.number().int().min(3).max(20).optional(),
  days: z.number().int().min(3).max(14).optional(),
});

export type GenerateBody = z.infer<typeof generateBodySchema>;

/** Flatten Zod issues into a readable single error string */
export function formatZodError(err: z.ZodError): string {
  const parts = err.issues.map((i) => {
    const path = i.path.join(".") || "body";
    return `${path}: ${i.message}`;
  });
  return parts.join(" · ") || "Invalid request";
}
