import { z } from 'zod';

export const UpdateThreadSchema = z.object({
  context: z.string().optional(),
  internalId: z.string().optional(),
  isActive: z.boolean().optional(),
  isArchived: z.boolean().optional(),
  isDeleted: z.boolean().optional(),
  isMuted: z.boolean().optional(),
  isPinned: z.boolean().optional(),
  projectStageId: z.string().optional(),
  metadata: z.record(z.any()).optional(),
  redFlag: z.boolean().optional(),
  sessionId: z.string().optional(),
  isFavorite: z.boolean().optional(),
  title: z.string().optional(),
  flowId: z.string().optional(),
  type: z.string().optional(),
  status: z.string().optional(),
  startTime: z.date().optional(),
  endTime: z.date().optional(),
  duration: z.number().optional(),
  responsable: z.object({
    app: z.string(),
    name: z.string(),
    entity: z.string(),
    identifier: z.string(),
  }).optional(),
  agents: z.object({
    set: z.array(z.object({
      id: z.string(),
    })),
  }).optional(),
});

export type UpdateThreadDto = z.infer<typeof UpdateThreadSchema>;
