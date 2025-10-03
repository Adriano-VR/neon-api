import { z } from 'zod';
export declare const UpdateNotificationSchema: z.ZodObject<{
    type: z.ZodOptional<z.ZodString>;
    title: z.ZodOptional<z.ZodString>;
    message: z.ZodOptional<z.ZodString>;
    data: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    isRead: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    type?: string | undefined;
    data?: Record<string, any> | undefined;
    message?: string | undefined;
    title?: string | undefined;
    isRead?: boolean | undefined;
}, {
    type?: string | undefined;
    data?: Record<string, any> | undefined;
    message?: string | undefined;
    title?: string | undefined;
    isRead?: boolean | undefined;
}>;
export type UpdateNotificationDto = z.infer<typeof UpdateNotificationSchema>;
