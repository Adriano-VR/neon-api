import { z } from 'zod';

export const CreateMcpServerSchema = z.object({
  name: z
    .string()
    .min(3, 'Nome deve ter pelo menos 3 caracteres')
    .max(50, 'Nome deve ter no máximo 50 caracteres'),
  description: z.string().optional(),
  url: z.string().url('URL deve ser válida').optional(),
  port: z
    .number()
    .min(1, 'Porta deve ser maior que 0')
    .max(65535, 'Porta deve ser menor que 65536')
    .optional(),
  protocol: z.enum(['http', 'https', 'ws', 'wss']).default('http'),
  version: z
    .string()
    .max(20, 'Versão deve ter no máximo 20 caracteres')
    .optional(),
  settings: z.record(z.any()).optional(),
  metadata: z.record(z.any()).optional(),
  workspaceId: z.string().uuid('Workspace ID deve ser um UUID válido'),
});

export type CreateMcpServerType = z.infer<typeof CreateMcpServerSchema>;
