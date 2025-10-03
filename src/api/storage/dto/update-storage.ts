import { z } from 'zod';

/**
 * Schema de validação para atualização de Storage
 * Segue os princípios SOLID e Clean Code
 */
export const UpdateStorageSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Nome deve ter pelo menos 1 caractere')
      .max(100, 'Nome deve ter no máximo 100 caracteres')
      .trim()
      .optional(),

    description: z
      .string()
      .min(1, 'Descrição deve ter pelo menos 1 caractere')
      .max(500, 'Descrição deve ter no máximo 500 caracteres')
      .trim()
      .optional(),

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
export type UpdateStorageType = z.infer<typeof UpdateStorageSchema>;
