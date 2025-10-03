import { z } from 'zod';
export declare const CredentialIdSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
export declare const CredentialUuidSchema: z.ZodObject<{
    uuid: z.ZodString;
}, "strip", z.ZodTypeAny, {
    uuid: string;
}, {
    uuid: string;
}>;
declare const CredentialIdDto_base: import("nestjs-zod").ZodDto<{
    id: string;
}, z.ZodObjectDef<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    id: string;
}>;
export declare class CredentialIdDto extends CredentialIdDto_base {
}
declare const CredentialUuidDto_base: import("nestjs-zod").ZodDto<{
    uuid: string;
}, z.ZodObjectDef<{
    uuid: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    uuid: string;
}>;
export declare class CredentialUuidDto extends CredentialUuidDto_base {
}
export type CredentialIdType = z.infer<typeof CredentialIdSchema>;
export type CredentialUuidType = z.infer<typeof CredentialUuidSchema>;
export {};
