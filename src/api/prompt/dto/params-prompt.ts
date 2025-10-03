import { z } from 'zod';

export const PromptIdSchema = z.object({
  id: z.string().min(1, 'ID é obrigatório'),
});

export const PromptSlugSchema = z.object({
  slug: z.string().min(1, 'Slug é obrigatório'),
});

export type PromptIdDto = z.infer<typeof PromptIdSchema>;
export type PromptSlugDto = z.infer<typeof PromptSlugSchema>;
