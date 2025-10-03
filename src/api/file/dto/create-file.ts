import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para criação de File
 * Segue os princípios SOLID e Clean Code
 */
export const CreateFileSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(255, 'Nome deve ter no máximo 255 caracteres')
    .trim(),

  url: z.string().url('URL deve ser uma URL válida').trim(),

  size: z
    .number()
    .int('Tamanho deve ser um número inteiro')
    .min(0, 'Tamanho deve ser maior ou igual a 0'),

  storageId: z.string().cuid('ID do Storage deve ser um CUID válido').trim(),
});

/**
 * DTO para criação de File com validação Zod
 * Implementa o princípio de responsabilidade única (SRP)
 */
export class CreateFileDto extends createZodDto(CreateFileSchema) {}

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type CreateFileType = z.infer<typeof CreateFileSchema>;
