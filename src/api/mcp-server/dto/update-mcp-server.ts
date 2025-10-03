import { z } from 'zod';

export const UpdateMcpServerSchema = z.object({
  name: z
    .string()
    .min(3, 'Nome deve ter pelo menos 3 caracteres')
    .max(50, 'Nome deve ter no máximo 50 caracteres')
    .optional(),
  description: z.string().optional(),
  url: z.string().url('URL deve ser válida').optional(),
  port: z
    .number()
    .min(1, 'Porta deve ser maior que 0')
    .max(65535, 'Porta deve ser menor que 65536')
    .optional(),
  protocol: z.enum(['http', 'https', 'ws', 'wss']).optional(),
  version: z
    .string()
    .max(20, 'Versão deve ter no máximo 20 caracteres')
    .optional(),
  status: z
    .enum(['ACTIVE', 'INACTIVE', 'CONNECTING', 'ERROR', 'maintenance'])
    .optional(),
  isActive: z.boolean().optional(),
  settings: z.record(z.any()).optional(),
  metadata: z.record(z.any()).optional(),
});

export type UpdateMcpServerType = z.infer<typeof UpdateMcpServerSchema>;
