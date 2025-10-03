import { z } from 'zod';

export const UpdatePromptSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(255, 'Nome deve ter no máximo 255 caracteres')
    .optional(),
  title: z
    .string()
    .min(1, 'Título é obrigatório')
    .max(255, 'Título deve ter no máximo 255 caracteres')
    .optional(),
  content: z.string().min(1, 'Conteúdo é obrigatório').optional(),
  description: z.string().optional(),
  category: z.string().optional(),
  is_active: z.boolean().optional(),
  is_default: z.boolean().optional(),
  metadata: z.record(z.any()).optional(),
  workspace_id: z.string().min(1, 'Workspace ID é obrigatório').optional(),
  slug: z.string().optional(),
});

export type UpdatePromptDto = z.infer<typeof UpdatePromptSchema>;
