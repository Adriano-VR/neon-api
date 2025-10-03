import { z } from 'zod';

export const McpServerIdSchema = z.object({
  id: z.string().uuid('ID deve ser um UUID válido'),
});

export type McpServerIdType = z.infer<typeof McpServerIdSchema>;
