import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateAppSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(100).trim(),
  slug: z
    .string()
    .min(1, 'Slug é obrigatório')
    .max(100)
    .regex(
      /^[a-z0-9-]+$/,
      'Slug deve conter apenas letras minúsculas, números e hífens',
    )
    .optional(),
  icon: z.string().max(100).optional(),
  color: z.string().max(100).optional(),
  settings: z.any().optional(),
});

export class CreateAppDto extends createZodDto(CreateAppSchema) {}

export type CreateAppType = z.infer<typeof CreateAppSchema>;
