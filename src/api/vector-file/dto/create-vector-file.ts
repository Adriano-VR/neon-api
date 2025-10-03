import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para criação de VectorFile
 * Segue os princípios SOLID e Clean Code
 */
export const CreateVectorFileSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(255, 'Nome deve ter no máximo 255 caracteres')
    .trim(),

  url: z
    .string()
    .min(1, 'Caminho é obrigatório')
    .max(500, 'Caminho deve ter no máximo 500 caracteres')
    .trim(),

  usage: z.any(),

  storageId: z.string().min(1, 'ID do VectorStorage é obrigatório'),
});

/**
 * DTO para criação de VectorFile com validação Zod
 * Implementa o princípio de responsabilidade única (SRP)
 */
export class CreateVectorFileDto extends createZodDto(CreateVectorFileSchema) {}

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type CreateVectorFileType = z.infer<typeof CreateVectorFileSchema>;
