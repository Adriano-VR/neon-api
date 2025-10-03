import { z } from 'zod';
export declare const UpdateProjectSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodEnum<["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED", "ACTIVE", "INACTIVE", "BLOCKED", "SUSPENDED", "DRAFT"]>>;
    createdBy: z.ZodOptional<z.ZodString>;
    workspaceId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    workspaceId?: string | undefined;
    description?: string | undefined;
    status?: "ACTIVE" | "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "INACTIVE" | "BLOCKED" | "SUSPENDED" | "DRAFT" | undefined;
    createdBy?: string | undefined;
}, {
    name?: string | undefined;
    workspaceId?: string | undefined;
    description?: string | undefined;
    status?: "ACTIVE" | "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "INACTIVE" | "BLOCKED" | "SUSPENDED" | "DRAFT" | undefined;
    createdBy?: string | undefined;
}>;
export type UpdateProjectDto = z.infer<typeof UpdateProjectSchema>;
