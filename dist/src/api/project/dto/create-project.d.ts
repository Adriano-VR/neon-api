import { z } from 'zod';
export declare const CreateProjectSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodEnum<["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED", "ACTIVE", "INACTIVE", "BLOCKED", "SUSPENDED", "DRAFT"]>>;
    createdBy: z.ZodString;
    workspaceId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    workspaceId: string;
    createdBy: string;
    description?: string | undefined;
    status?: "ACTIVE" | "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "INACTIVE" | "BLOCKED" | "SUSPENDED" | "DRAFT" | undefined;
}, {
    name: string;
    workspaceId: string;
    createdBy: string;
    description?: string | undefined;
    status?: "ACTIVE" | "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "INACTIVE" | "BLOCKED" | "SUSPENDED" | "DRAFT" | undefined;
}>;
export type CreateProjectDto = z.infer<typeof CreateProjectSchema>;
