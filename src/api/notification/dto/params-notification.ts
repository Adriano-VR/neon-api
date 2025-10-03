import { z } from 'zod';

export const NotificationIdSchema = z.object({
  id: z.string().uuid('ID deve ser um UUID válido'),
});

export type NotificationIdType = z.infer<typeof NotificationIdSchema>;
