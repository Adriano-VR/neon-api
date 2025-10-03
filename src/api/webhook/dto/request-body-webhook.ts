import { z } from 'zod';

//Todo: Tipagem do Dialog
export const RequestBodyWebhookSchema = z.object({
  session_id: z.string().optional(),
  sender: z.object({
    entity: z.enum(['USER', 'CONTACT', 'AGENT', 'credential']),
    identifier: z.string(),
    app: z.enum([
      'WEB_CHAT',
      'WHATSAPP_WEB',
      'WHATSAPP_API',
      'INSTAGRAM',
      'TELEGRAM',
      'AGENT',
    ]),
  }),
  destination: z.object({
    entity: z.enum(['USER', 'CONTACT', 'AGENT', 'credential']),
    identifier: z.string(),
    app: z.enum([
      'WEB_CHAT',
      'WHATSAPP_WEB',
      'WHATSAPP_API',
      'INSTAGRAM',
      'TELEGRAM',
      'AGENT',
    ]),
  }),
  content: z.object({
    type: z.enum(['TEXT', 'IMAGE', 'VIDEO', 'AUDIO', 'FILE']),
    payload: z.object({
      text: z.string(),
    }),
  }),
  metadata: z.any(),
  timestamp: z.string(),
});

export type RequestBodyWebhookType = z.infer<typeof RequestBodyWebhookSchema>;
