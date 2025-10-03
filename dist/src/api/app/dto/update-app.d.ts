import { z } from 'zod';
export declare const UpdateAppSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    slug: z.ZodOptional<z.ZodString>;
    icon: z.ZodOptional<z.ZodString>;
    color: z.ZodOptional<z.ZodString>;
    settings: z.ZodOptional<z.ZodAny>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    slug?: string | undefined;
    settings?: any;
    icon?: string | undefined;
    color?: string | undefined;
}, {
    name?: string | undefined;
    slug?: string | undefined;
    settings?: any;
    icon?: string | undefined;
    color?: string | undefined;
}>;
declare const UpdateAppDto_base: import("nestjs-zod").ZodDto<{
    name?: string | undefined;
    slug?: string | undefined;
    settings?: any;
    icon?: string | undefined;
    color?: string | undefined;
}, z.ZodObjectDef<{
    name: z.ZodOptional<z.ZodString>;
    slug: z.ZodOptional<z.ZodString>;
    icon: z.ZodOptional<z.ZodString>;
    color: z.ZodOptional<z.ZodString>;
    settings: z.ZodOptional<z.ZodAny>;
}, "strip", z.ZodTypeAny>, {
    name?: string | undefined;
    slug?: string | undefined;
    settings?: any;
    icon?: string | undefined;
    color?: string | undefined;
}>;
export declare class UpdateAppDto extends UpdateAppDto_base {
}
export type UpdateAppType = z.infer<typeof UpdateAppSchema>;
export {};
