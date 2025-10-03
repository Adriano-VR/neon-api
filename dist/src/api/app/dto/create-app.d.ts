import { z } from 'zod';
export declare const CreateAppSchema: z.ZodObject<{
    name: z.ZodString;
    slug: z.ZodOptional<z.ZodString>;
    icon: z.ZodOptional<z.ZodString>;
    color: z.ZodOptional<z.ZodString>;
    settings: z.ZodOptional<z.ZodAny>;
}, "strip", z.ZodTypeAny, {
    name: string;
    slug?: string | undefined;
    settings?: any;
    icon?: string | undefined;
    color?: string | undefined;
}, {
    name: string;
    slug?: string | undefined;
    settings?: any;
    icon?: string | undefined;
    color?: string | undefined;
}>;
declare const CreateAppDto_base: import("nestjs-zod").ZodDto<{
    name: string;
    slug?: string | undefined;
    settings?: any;
    icon?: string | undefined;
    color?: string | undefined;
}, z.ZodObjectDef<{
    name: z.ZodString;
    slug: z.ZodOptional<z.ZodString>;
    icon: z.ZodOptional<z.ZodString>;
    color: z.ZodOptional<z.ZodString>;
    settings: z.ZodOptional<z.ZodAny>;
}, "strip", z.ZodTypeAny>, {
    name: string;
    slug?: string | undefined;
    settings?: any;
    icon?: string | undefined;
    color?: string | undefined;
}>;
export declare class CreateAppDto extends CreateAppDto_base {
}
export type CreateAppType = z.infer<typeof CreateAppSchema>;
export {};
