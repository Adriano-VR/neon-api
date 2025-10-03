import { z } from 'zod';
export declare const CreateVectorFileSchema: z.ZodObject<{
    name: z.ZodString;
    url: z.ZodString;
    usage: z.ZodAny;
    storageId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    url: string;
    storageId: string;
    usage?: any;
}, {
    name: string;
    url: string;
    storageId: string;
    usage?: any;
}>;
declare const CreateVectorFileDto_base: import("nestjs-zod").ZodDto<{
    name: string;
    url: string;
    storageId: string;
    usage?: any;
}, z.ZodObjectDef<{
    name: z.ZodString;
    url: z.ZodString;
    usage: z.ZodAny;
    storageId: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    name: string;
    url: string;
    storageId: string;
    usage?: any;
}>;
export declare class CreateVectorFileDto extends CreateVectorFileDto_base {
}
export type CreateVectorFileType = z.infer<typeof CreateVectorFileSchema>;
export {};
