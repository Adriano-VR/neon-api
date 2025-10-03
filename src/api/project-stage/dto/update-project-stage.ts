import { z } from 'zod';

export const UpdateProjectStageSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(255, 'Nome deve ter no máximo 255 caracteres')
    .optional(),
  description: z.string().optional(),
  order: z.number().int().min(0).optional(),
  projectId: z.string().min(1, 'Project ID é obrigatório').optional(),
});

export type UpdateProjectStageDto = z.infer<typeof UpdateProjectStageSchema>;
