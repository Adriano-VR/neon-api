import { z } from 'zod';

export const CreateProjectStageSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(255, 'Nome deve ter no máximo 255 caracteres'),
  description: z.string().optional(),
  order: z.number().int().min(0).optional(),
  projectId: z.string().min(1, 'Project ID é obrigatório'),
});

export type CreateProjectStageDto = z.infer<typeof CreateProjectStageSchema>;
