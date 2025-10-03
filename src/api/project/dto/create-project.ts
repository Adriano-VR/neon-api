import { z } from 'zod';

export const CreateProjectSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(255, 'Nome deve ter no máximo 255 caracteres'),
  description: z.string().optional(),
  status: z
    .enum([
      'PENDING',
      'IN_PROGRESS',
      'COMPLETED',
      'CANCELLED',
      'ACTIVE',
      'INACTIVE',
      'BLOCKED',
      'SUSPENDED',
      'DRAFT',
    ])
    .optional(),
  createdBy: z.string().min(1, 'Created By é obrigatório'),
  workspaceId: z.string().min(1, 'Workspace ID é obrigatório'),
});

export type CreateProjectDto = z.infer<typeof CreateProjectSchema>;
