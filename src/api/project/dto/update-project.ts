import { z } from 'zod';

export const UpdateProjectSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(255, 'Nome deve ter no máximo 255 caracteres')
    .optional(),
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
  createdBy: z.string().min(1, 'Created By é obrigatório').optional(),
  workspaceId: z.string().min(1, 'Workspace ID é obrigatório').optional(),
});

export type UpdateProjectDto = z.infer<typeof UpdateProjectSchema>;
