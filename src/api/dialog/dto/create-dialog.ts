import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Interface padronizada para o content das mensagens
 * Garante consistência entre mensagens enviadas e recebidas
 */
export interface DialogContent {
  type:
  | 'TEXT'
  | 'IMAGE'
  | 'VIDEO'
  | 'AUDIO'
  | 'DOCUMENT'
  | 'LOCATION'
  | 'CONTACT'
  | 'FILE';
  text?: string;
  payload?: any;
  [key: string]: any; // Para compatibilidade com Prisma
}

/**
 * Schema de validação para criação de dialogs
 * Segue os princípios SOLID e Clean Code
 */
export const CreateDialogSchema = z.object({
  threadId: z.string().optional(),

  sessionId: z
    .string()
    .min(1, 'Session ID deve ter pelo menos 1 caractere')
    .max(100, 'Session ID deve ter no máximo 100 caracteres')
    .trim()
    .optional(),

  sender: z.object({
    entity: z.enum(['USER', 'AGENT', 'TASK', 'SYSTEM', 'CONTACT', 'CREDENTIAL']),
    identifier: z.string(),
    name: z.string().optional(),
    app: z.string().optional(),
  }).optional(),

  destination: z.object({
    entity: z.enum(['USER', 'AGENT', 'TASK', 'SYSTEM', 'CONTACT', 'CREDENTIAL']),
    identifier: z.string(),
    name: z.string().optional(),
    app: z.string().optional(),
  }).optional(),

  content: z
    .object({
      type: z.enum([
        'TEXT',
        'IMAGE',
        'VIDEO',
        'AUDIO',
        'DOCUMENT',
        'LOCATION',
        'CONTACT',
        'FILE',
      ]),
      text: z.string().optional(),
      payload: z.any().optional(),
    })
    .default({ type: 'TEXT', text: '', payload: {} }),

  metadata: z.record(z.any()).default({}),

  timestamp: z
    .string()
    .datetime('Timestamp deve ser uma data válida')
    .optional()
    .or(z.date()),
});

/**
 * DTO para criação de dialogs com validação Zod
 * Implementa o princípio de responsabilidade única (SRP)
 */
export class CreateDialogDto extends createZodDto(CreateDialogSchema) { }

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type CreateDialogType = z.infer<typeof CreateDialogSchema>;
