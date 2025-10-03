import { z } from 'zod';

export const AppIdSchema = z.object({
  id: z.string().min(1, 'ID é obrigatório'),
});

export const AppSlugSchema = z.object({
  slug: z
    .string()
    .min(1, 'Slug é obrigatório')
    .max(100)
    .regex(
      /^[a-z0-9-]+$/,
      'Slug deve conter apenas letras minúsculas, números e hífens',
    ),
});

export type AppIdDto = z.infer<typeof AppIdSchema>;
export type AppSlugDto = z.infer<typeof AppSlugSchema>;
