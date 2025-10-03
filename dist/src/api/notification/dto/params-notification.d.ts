import { z } from 'zod';
export declare const NotificationIdSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
export type NotificationIdType = z.infer<typeof NotificationIdSchema>;
