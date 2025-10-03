import { z } from 'zod';
export declare const CreateNotificationSchema: z.ZodObject<{
    type: z.ZodString;
    title: z.ZodString;
    message: z.ZodString;
    profileId: z.ZodString;
    workspaceId: z.ZodString;
    data: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    isRead: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    workspaceId: string;
    type: string;
    message: string;
    title: string;
    isRead: boolean;
    profileId: string;
    data?: Record<string, any> | undefined;
}, {
    workspaceId: string;
    type: string;
    message: string;
    title: string;
    profileId: string;
    data?: Record<string, any> | undefined;
    isRead?: boolean | undefined;
}>;
export type CreateNotificationDto = z.infer<typeof CreateNotificationSchema>;
