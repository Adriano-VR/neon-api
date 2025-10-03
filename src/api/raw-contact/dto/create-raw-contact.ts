import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateRawContactSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  email: z.string().email('Email deve ser válido').optional(),
  phone: z.string().optional(),
  company: z.string().optional(),
  position: z.string().optional(),
  industry: z.string().optional(),
  source: z.string().optional(),
  status: z.string().default('cold'),
  notes: z.string().optional(),
  score: z.number().int().min(0).default(0),
  lastContact: z.date().optional(),
  nextFollowUp: z.date().optional(),
  linkedinUrl: z.string().url('LinkedIn URL deve ser válida').optional(),
  website: z.string().url('Website deve ser válido').optional(),
  location: z.string().optional(),
  size: z.string().optional(),
  budget: z.string().optional(),
  timeline: z.string().optional(),
  placeId: z.string().optional(),
  workspaceId: z.string().uuid('Workspace ID deve ser um UUID válido'),
});

export class CreateRawContactDto extends createZodDto(CreateRawContactSchema) {}

export type CreateRawContactType = z.infer<typeof CreateRawContactSchema>;
