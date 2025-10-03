import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RawContactIdSchema = z.object({
  id: z.string().uuid('ID deve ser um UUID válido'),
});

export const RawContactEmailSchema = z.object({
  email: z.string().email('Email deve ser válido'),
});

export class RawContactIdDto extends createZodDto(RawContactIdSchema) {}

export class RawContactEmailDto extends createZodDto(RawContactEmailSchema) {}

export type RawContactIdType = z.infer<typeof RawContactIdSchema>;
export type RawContactEmailType = z.infer<typeof RawContactEmailSchema>;
