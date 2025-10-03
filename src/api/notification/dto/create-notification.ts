import { z } from 'zod';

export const CreateNotificationSchema = z.object({
  type: z.string().min(1, 'Tipo é obrigatório'),
  title: z.string().min(1, 'Título é obrigatório'),
  message: z.string().min(1, 'Mensagem é obrigatória'),
  profileId: z.string().uuid('ID do perfil deve ser um UUID válido'),
  workspaceId: z.string().uuid('ID do workspace deve ser um UUID válido'),
  data: z.record(z.any()).optional(),
  isRead: z.boolean().default(false),
});

export type CreateNotificationDto = z.infer<typeof CreateNotificationSchema>;
