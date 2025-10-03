import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para ID de contato
 */
export const ContactIdSchema = z.object({
  id: z.string().min(1, 'ID é obrigatório'),
});

/**
 * Schema de validação para Email de contato (usado como identificador único)
 */
export const ContactEmailSchema = z.object({
  email: z
    .string()
    .email('Email deve ter um formato válido')
    .min(1, 'Email é obrigatório'),
});

/**
 * DTO para ID de contato com validação Zod
 */
export class ContactIdDto extends createZodDto(ContactIdSchema) {}

/**
 * DTO para Email de contato com validação Zod
 */
export class ContactEmailDto extends createZodDto(ContactEmailSchema) {}

/**
 * Tipos TypeScript derivados dos schemas Zod
 */
export type ContactIdType = z.infer<typeof ContactIdSchema>;
export type ContactEmailType = z.infer<typeof ContactEmailSchema>;
