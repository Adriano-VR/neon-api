import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para atualização de credenciais
 * Segue os princípios SOLID e Clean Code
 */
export const UpdateCredentialSchema = z.object({
  flowId: z.string().min(1, 'flowId não pode ser vazio').trim().optional(),

  appId: z.string().min(1, 'appId não pode ser vazio').trim().optional(),

  status: z.string().min(1, 'status não pode ser vazio').trim().optional(),

  type: z
    .enum(['default'], {
      errorMap: () => ({ message: 'type deve ser um valor válido' }),
    })
    .optional(),

  name: z
    .string()
    .max(100, 'Nome deve ter no máximo 100 caracteres')
    .trim()
    .optional(),

  credencias: z.any().optional(),

  provider: z.string().min(1, 'provider não pode ser vazio').trim().optional(),

  workspaceId: z.string().trim().optional(),

  data: z.any().optional(),

  agentId: z.string().trim().optional().nullable(),
  settings: z.any().optional(),
});

/**
 * DTO para atualização de credenciais com validação Zod
 * Implementa o princípio de responsabilidade única (SRP)
 */
export class UpdateCredentialDto extends createZodDto(UpdateCredentialSchema) { }

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type UpdateCredentialType = z.infer<typeof UpdateCredentialSchema>;
