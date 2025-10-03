import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para criação de Storage
 * Segue os princípios SOLID e Clean Code
 */
export const CreateStorageSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(100, 'Nome deve ter no máximo 100 caracteres')
    .trim(),

  description: z
    .string()
    .min(1, 'Descrição é obrigatória')
    .max(500, 'Descrição deve ter no máximo 500 caracteres')
    .trim(),

  size: z
    .number()
    .int('Tamanho deve ser um número inteiro')
    .min(0, 'Tamanho deve ser maior ou igual a 0'),

  workspaceId: z.string().optional(),

  agentId: z
    .string()

    .optional(),
});

/**
 * DTO para criação de Storage com validação Zod
 * Implementa o princípio de responsabilidade única (SRP)
 */
export class CreateStorageDto extends createZodDto(CreateStorageSchema) {}

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type CreateStorageType = z.infer<typeof CreateStorageSchema>;
