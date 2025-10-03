import { z } from 'zod';
export declare const CreateFileSchema: z.ZodObject<{
    name: z.ZodString;
    url: z.ZodString;
    size: z.ZodNumber;
    storageId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    url: string;
    size: number;
    storageId: string;
}, {
    name: string;
    url: string;
    size: number;
    storageId: string;
}>;
declare const CreateFileDto_base: import("nestjs-zod").ZodDto<{
    name: string;
    url: string;
    size: number;
    storageId: string;
}, z.ZodObjectDef<{
    name: z.ZodString;
    url: z.ZodString;
    size: z.ZodNumber;
    storageId: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    name: string;
    url: string;
    size: number;
    storageId: string;
}>;
export declare class CreateFileDto extends CreateFileDto_base {
}
export type CreateFileType = z.infer<typeof CreateFileSchema>;
export {};
