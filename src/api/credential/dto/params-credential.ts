import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para ID de credencial
 */
export const CredentialIdSchema = z.object({
  id: z.string().min(1, 'ID é obrigatório'),
});

/**
 * Schema de validação para UUID de credencial
 */
export const CredentialUuidSchema = z.object({
  uuid: z.string(),
});

/**
 * DTO para ID de credencial com validação Zod
 */
export class CredentialIdDto extends createZodDto(CredentialIdSchema) {}

/**
 * DTO para UUID de credencial com validação Zod
 */
export class CredentialUuidDto extends createZodDto(CredentialUuidSchema) {}

/**
 * Tipos TypeScript derivados dos schemas Zod
 */
export type CredentialIdType = z.infer<typeof CredentialIdSchema>;
export type CredentialUuidType = z.infer<typeof CredentialUuidSchema>;
