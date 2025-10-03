import { z } from 'zod';

export const WorkspaceIdSchema = z.object({
  id: z.string().min(1, 'ID é obrigatório'),
});

export const WorkspaceSlugSchema = z.object({
  slug: z.string().min(1, 'Slug é obrigatório'),
});

export type WorkspaceIdDto = z.infer<typeof WorkspaceIdSchema>;
export type WorkspaceSlugDto = z.infer<typeof WorkspaceSlugSchema>;
