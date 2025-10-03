import { z } from 'zod';
export declare const UpdateThreadSchema: z.ZodObject<{
    context: z.ZodOptional<z.ZodString>;
    internalId: z.ZodOptional<z.ZodString>;
    isActive: z.ZodOptional<z.ZodBoolean>;
    isArchived: z.ZodOptional<z.ZodBoolean>;
    isDeleted: z.ZodOptional<z.ZodBoolean>;
    isMuted: z.ZodOptional<z.ZodBoolean>;
    isPinned: z.ZodOptional<z.ZodBoolean>;
    projectStageId: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    redFlag: z.ZodOptional<z.ZodBoolean>;
    sessionId: z.ZodOptional<z.ZodString>;
    isFavorite: z.ZodOptional<z.ZodBoolean>;
    title: z.ZodOptional<z.ZodString>;
    flowId: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodString>;
    startTime: z.ZodOptional<z.ZodDate>;
    endTime: z.ZodOptional<z.ZodDate>;
    duration: z.ZodOptional<z.ZodNumber>;
    responsable: z.ZodOptional<z.ZodObject<{
        app: z.ZodString;
        name: z.ZodString;
        entity: z.ZodString;
        identifier: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        name: string;
        app: string;
        entity: string;
        identifier: string;
    }, {
        name: string;
        app: string;
        entity: string;
        identifier: string;
    }>>;
    agents: z.ZodOptional<z.ZodObject<{
        set: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            id: string;
        }, {
            id: string;
        }>, "many">;
    }, "strip", z.ZodTypeAny, {
        set: {
            id: string;
        }[];
    }, {
        set: {
            id: string;
        }[];
    }>>;
}, "strip", z.ZodTypeAny, {
    type?: string | undefined;
    isActive?: boolean | undefined;
    metadata?: Record<string, any> | undefined;
    status?: string | undefined;
    agents?: {
        set: {
            id: string;
        }[];
    } | undefined;
    sessionId?: string | undefined;
    context?: string | undefined;
    title?: string | undefined;
    responsable?: {
        name: string;
        app: string;
        entity: string;
        identifier: string;
    } | undefined;
    isFavorite?: boolean | undefined;
    isArchived?: boolean | undefined;
    isDeleted?: boolean | undefined;
    isMuted?: boolean | undefined;
    isPinned?: boolean | undefined;
    projectStageId?: string | undefined;
    internalId?: string | undefined;
    redFlag?: boolean | undefined;
    duration?: number | undefined;
    endTime?: Date | undefined;
    flowId?: string | undefined;
    startTime?: Date | undefined;
}, {
    type?: string | undefined;
    isActive?: boolean | undefined;
    metadata?: Record<string, any> | undefined;
    status?: string | undefined;
    agents?: {
        set: {
            id: string;
        }[];
    } | undefined;
    sessionId?: string | undefined;
    context?: string | undefined;
    title?: string | undefined;
    responsable?: {
        name: string;
        app: string;
        entity: string;
        identifier: string;
    } | undefined;
    isFavorite?: boolean | undefined;
    isArchived?: boolean | undefined;
    isDeleted?: boolean | undefined;
    isMuted?: boolean | undefined;
    isPinned?: boolean | undefined;
    projectStageId?: string | undefined;
    internalId?: string | undefined;
    redFlag?: boolean | undefined;
    duration?: number | undefined;
    endTime?: Date | undefined;
    flowId?: string | undefined;
    startTime?: Date | undefined;
}>;
export type UpdateThreadDto = z.infer<typeof UpdateThreadSchema>;
