import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para atualização de contatos
 * Baseado no modelo Prisma Contact e seguindo padrão do Agent
 */
export const UpdateContactSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome deve ter pelo menos 1 caractere')
    .max(255, 'Nome deve ter no máximo 255 caracteres')
    .trim()
    .optional(),

  email: z.string().email('Email deve ter um formato válido').optional(),

  phone: z
    .string()
    .min(1, 'Telefone deve ter pelo menos 1 dígito')
    .max(20, 'Telefone deve ter no máximo 20 caracteres')
    .trim()
    .optional(),
  photo_url: z.string().url('URL da foto deve ser válida').optional(),
  workspace_id: z.string().min(1, 'Workspace ID é obrigatório').optional(),
});

/**
 * DTO para atualização de contatos com validação Zod
 * Implementa o princípio de responsabilidade única (SRP)
 */
export class UpdateContactDto extends createZodDto(UpdateContactSchema) {}

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type UpdateContactType = z.infer<typeof UpdateContactSchema>;
