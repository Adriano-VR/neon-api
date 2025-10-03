import { z } from 'zod';

export const ProjectStageIdSchema = z.object({
  id: z.string().min(1, 'ID é obrigatório'),
});

export const ProjectStageNameSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
});

export type ProjectStageIdDto = z.infer<typeof ProjectStageIdSchema>;
export type ProjectStageNameDto = z.infer<typeof ProjectStageNameSchema>;
