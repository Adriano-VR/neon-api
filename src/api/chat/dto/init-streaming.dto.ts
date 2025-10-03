import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Schema de validação para criação de agentes
 * Segue os princípios SOLID e Clean Code
 */


export const InitStreamingSchema = z.object({
    userId: z.string(),
    agentId: z.string(),
    threadId: z.string().optional(),
    message: z.any(),
    isWidget: z.boolean().optional().default(false),
});

/**
 * DTO para criação de agentes com validação Zod
 * Implementa o princípio de responsabilidade única (SRP)
 */
export class InitStreamingDto extends createZodDto(InitStreamingSchema) { }

/**
 * Tipo TypeScript derivado do schema Zod
 * Garante type safety em tempo de compilação
 */
export type InitStreamingType = z.infer<typeof InitStreamingSchema>;
