import { z } from 'zod';

export const UpdateNotificationSchema = z.object({
  type: z.string().min(1, 'Tipo é obrigatório').optional(),
  title: z.string().min(1, 'Título é obrigatório').optional(),
  message: z.string().min(1, 'Mensagem é obrigatória').optional(),
  data: z.record(z.any()).optional(),
  isRead: z.boolean().optional(),
});

export type UpdateNotificationDto = z.infer<typeof UpdateNotificationSchema>;
