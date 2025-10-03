import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para atualização de dialogs
 * Segue os princípios SOLID e Clean Code
 */
export const UpdateDialogSchema = z.object({
  threadId: z.string().optional(),

  sessionId: z
    .string()
    .min(1, 'Session ID deve ter pelo menos 1 caractere')
    .max(100, 'Session ID deve ter no máximo 100 caracteres')
    .trim()
    .optional(),

  sender: z.record(z.any()).optional(),

  destination: z.record(z.any()).optional(),

  content: z.record(z.any()).optional(),

  metadata: z.record(z.any()).optional(),

  timestamp: z
    .string()
    .datetime('Timestamp deve ser uma data válida')
    .optional()
    .or(z.date()),

  credentialId: z
    .string()

    .optional(),
});

/**
 * DTO para atualização de dialogs com validação Zod
 * Implementa o princípio de responsabilidade única (SRP)
 */
export class UpdateDialogDto extends createZodDto(UpdateDialogSchema) {}

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type UpdateDialogType = z.infer<typeof UpdateDialogSchema>;
