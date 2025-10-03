import { z } from 'zod';

export const ProjectIdSchema = z.object({
  id: z.string().min(1, 'ID é obrigatório'),
});

export const ProjectNameSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
});

export type ProjectIdDto = z.infer<typeof ProjectIdSchema>;
export type ProjectNameDto = z.infer<typeof ProjectNameSchema>;
