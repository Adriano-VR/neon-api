import { z } from 'zod';

/**
 * Schema de validação para atualização de File
 * Segue os princípios SOLID e Clean Code
 */
export const UpdateFileSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Nome deve ter pelo menos 1 caractere')
      .max(255, 'Nome deve ter no máximo 255 caracteres')
      .trim()
      .optional(),

    url: z.string().url('URL deve ser uma URL válida').trim().optional(),

    size: z
      .number()
      .int('Tamanho deve ser um número inteiro')
      .min(0, 'Tamanho deve ser maior ou igual a 0')
      .optional(),
  })
  .passthrough(); // Permite campos extras sem falhar

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type UpdateFileType = z.infer<typeof UpdateFileSchema>;
