import { CredentialStatus } from '@prisma/client';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para criação de credenciais
 * Segue os princípios SOLID e Clean Code
 */
export const CreateCredentialSchema = z.object({
  appId: z.string().min(1, 'appId é obrigatório').trim().optional(),
  mcpServerId: z.string().min(1, 'mcpServerId é obrigatório').trim().optional(),

  slug: z.string().min(1, 'slug é obrigatório').trim(),

  type: z
    .enum(['DEFAULT', 'MCP', 'APP'], {
      errorMap: () => ({ message: 'type deve ser um valor válido' }),
    })
    .default('DEFAULT'),

  name: z
    .string()
    .max(100, 'Nome deve ter no máximo 100 caracteres')
    .trim()
    .optional(),

  credencias: z.any().optional(),

  provider: z.string().trim().optional(),

  workspaceId: z.string().trim().optional(),

  data: z.any().optional(),

  status: z
    .enum(
      [
        CredentialStatus.PENDING,
        CredentialStatus.ACTIVE,
        CredentialStatus.INACTIVE,
        CredentialStatus.ERROR,
        CredentialStatus.CONNECTING,
      ],
      {
        errorMap: () => ({ message: 'status deve ser um valor válido' }),
      },
    )
    .default('PENDING')
    .optional(),

  mcpServers: z.array(z.string()).optional(),

  selectedTools: z.array(z.any()).optional(),

  agentId: z.string().trim().optional(),

  settings: z.any().optional(),
});

/**
 * DTO para criação de credenciais com validação Zod
 * Implementa o princípio de responsabilidade única (SRP)
 */
export class CreateCredentialDto extends createZodDto(CreateCredentialSchema) { }

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type CreateCredentialType = z.infer<typeof CreateCredentialSchema>;
