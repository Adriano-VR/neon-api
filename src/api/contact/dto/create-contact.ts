import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para criação de contatos
 * Baseado no modelo Prisma Contact e seguindo padrão do Agent
 */
export const CreateContactSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(255, 'Nome deve ter no máximo 255 caracteres'),
  email: z.string().email('Email deve ter um formato válido').optional(),
  phone: z.string().optional(),
  photoUrl: z.string().url('URL da foto deve ser válida').optional(),
  workspaceId: z.string().min(1, 'Workspace ID é obrigatório'),
});

/**
 * DTO para criação de contatos com validação Zod
 * Implementa o princípio de responsabilidade única (SRP)
 */
export class CreateContactDto extends createZodDto(CreateContactSchema) {}

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type CreateContactType = z.infer<typeof CreateContactSchema>;
