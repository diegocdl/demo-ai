import { z } from "zod";

export const photoCoachSchema = z.object({
  overallScore: z.number().int().min(0).max(100),
  summary: z.string().min(12).max(220),
  categoryScores: z.object({
    composition: z.number().int().min(0).max(10),
    lighting: z.number().int().min(0).max(10),
    focusAndClarity: z.number().int().min(0).max(10),
    storytelling: z.number().int().min(0).max(10)
  }),
  strengths: z.array(z.string().min(3).max(120)).min(2).max(4),
  issues: z.array(z.string().min(3).max(120)).min(2).max(4),
  nextShotSuggestions: z.array(z.string().min(3).max(140)).length(3),
  commentary: z.string().min(20).max(420),
  captionIdea: z.string().min(3).max(120)
});

export type PhotoCoachResult = z.infer<typeof photoCoachSchema>;
