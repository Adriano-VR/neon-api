import { z } from 'zod';
export declare const UpdateContactSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    email: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    photo_url: z.ZodOptional<z.ZodString>;
    workspace_id: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    email?: string | undefined;
    phone?: string | undefined;
    photo_url?: string | undefined;
    workspace_id?: string | undefined;
}, {
    name?: string | undefined;
    email?: string | undefined;
    phone?: string | undefined;
    photo_url?: string | undefined;
    workspace_id?: string | undefined;
}>;
declare const UpdateContactDto_base: import("nestjs-zod").ZodDto<{
    name?: string | undefined;
    email?: string | undefined;
    phone?: string | undefined;
    photo_url?: string | undefined;
    workspace_id?: string | undefined;
}, z.ZodObjectDef<{
    name: z.ZodOptional<z.ZodString>;
    email: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    photo_url: z.ZodOptional<z.ZodString>;
    workspace_id: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny>, {
    name?: string | undefined;
    email?: string | undefined;
    phone?: string | undefined;
    photo_url?: string | undefined;
    workspace_id?: string | undefined;
}>;
export declare class UpdateContactDto extends UpdateContactDto_base {
}
export type UpdateContactType = z.infer<typeof UpdateContactSchema>;
export {};
