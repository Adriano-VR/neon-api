import { z } from 'zod';
export declare const UpdateVectorFileSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    path: z.ZodOptional<z.ZodString>;
    size: z.ZodOptional<z.ZodNumber>;
    storageId: z.ZodOptional<z.ZodString>;
}, "passthrough", z.ZodTypeAny, z.objectOutputType<{
    name: z.ZodOptional<z.ZodString>;
    path: z.ZodOptional<z.ZodString>;
    size: z.ZodOptional<z.ZodNumber>;
    storageId: z.ZodOptional<z.ZodString>;
}, z.ZodTypeAny, "passthrough">, z.objectInputType<{
    name: z.ZodOptional<z.ZodString>;
    path: z.ZodOptional<z.ZodString>;
    size: z.ZodOptional<z.ZodNumber>;
    storageId: z.ZodOptional<z.ZodString>;
}, z.ZodTypeAny, "passthrough">>;
export type UpdateVectorFileType = z.infer<typeof UpdateVectorFileSchema>;
