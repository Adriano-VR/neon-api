import { z } from 'zod';
export declare const CreateContactSchema: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    photoUrl: z.ZodOptional<z.ZodString>;
    workspaceId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    workspaceId: string;
    email?: string | undefined;
    phone?: string | undefined;
    photoUrl?: string | undefined;
}, {
    name: string;
    workspaceId: string;
    email?: string | undefined;
    phone?: string | undefined;
    photoUrl?: string | undefined;
}>;
declare const CreateContactDto_base: import("nestjs-zod").ZodDto<{
    name: string;
    workspaceId: string;
    email?: string | undefined;
    phone?: string | undefined;
    photoUrl?: string | undefined;
}, z.ZodObjectDef<{
    name: z.ZodString;
    email: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    photoUrl: z.ZodOptional<z.ZodString>;
    workspaceId: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    name: string;
    workspaceId: string;
    email?: string | undefined;
    phone?: string | undefined;
    photoUrl?: string | undefined;
}>;
export declare class CreateContactDto extends CreateContactDto_base {
}
export type CreateContactType = z.infer<typeof CreateContactSchema>;
export {};
