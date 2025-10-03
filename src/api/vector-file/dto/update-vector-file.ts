import { z } from 'zod';

/**
 * Schema de validação para atualização de VectorFile
 * Segue os princípios SOLID e Clean Code
 */
export const UpdateVectorFileSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Nome deve ter pelo menos 1 caractere')
      .max(255, 'Nome deve ter no máximo 255 caracteres')
      .trim()
      .optional(),

    path: z
      .string()
      .min(1, 'Caminho deve ter pelo menos 1 caractere')
      .max(500, 'Caminho deve ter no máximo 500 caracteres')
      .trim()
      .optional(),

    size: z
      .number()
      .int('Tamanho deve ser um número inteiro')
      .min(0, 'Tamanho deve ser maior ou igual a 0')
      .optional(),

    storageId: z
      .string()

      .optional(),
  })
  .passthrough(); // Permite campos extras sem falhar

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type UpdateVectorFileType = z.infer<typeof UpdateVectorFileSchema>;
