import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpdateAppSchema = z.object({
  name: z.string().min(1).max(100).trim().optional(),
  slug: z
    .string()
    .min(1)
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

export class UpdateAppDto extends createZodDto(UpdateAppSchema) {}

export type UpdateAppType = z.infer<typeof UpdateAppSchema>;
