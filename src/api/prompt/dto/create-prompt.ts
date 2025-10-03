import { z } from 'zod';

export const CreatePromptSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(255, 'Nome deve ter no máximo 255 caracteres'),
  title: z
    .string()
    .min(1, 'Título é obrigatório')
    .max(255, 'Título deve ter no máximo 255 caracteres'),
  content: z.string().min(1, 'Conteúdo é obrigatório'),
  description: z.string().optional(),
  category: z.string().optional(),
  is_active: z.boolean().optional().default(true),
  is_default: z.boolean().optional().default(false),
  metadata: z.record(z.any()).optional().default({}),
  workspace_id: z.string().min(1, 'Workspace ID é obrigatório'),
});

export type CreatePromptDto = z.infer<typeof CreatePromptSchema>;
