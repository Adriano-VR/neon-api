import { z } from 'zod';
export declare const ThreadMemberIdSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
export declare const ThreadMemberThreadIdSchema: z.ZodObject<{
    threadId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    threadId: string;
}, {
    threadId: string;
}>;
export declare const ThreadMemberEntitySchema: z.ZodObject<{
    entity: z.ZodEnum<["USER", "CONTACT", "AGENT", "credential"]>;
    entityId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    entity: "credential" | "AGENT" | "CONTACT" | "USER";
    entityId: string;
}, {
    entity: "credential" | "AGENT" | "CONTACT" | "USER";
    entityId: string;
}>;
declare const ThreadMemberIdDto_base: import("nestjs-zod").ZodDto<{
    id: string;
}, z.ZodObjectDef<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    id: string;
}>;
export declare class ThreadMemberIdDto extends ThreadMemberIdDto_base {
}
declare const ThreadMemberThreadIdDto_base: import("nestjs-zod").ZodDto<{
    threadId: string;
}, z.ZodObjectDef<{
    threadId: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    threadId: string;
}>;
export declare class ThreadMemberThreadIdDto extends ThreadMemberThreadIdDto_base {
}
declare const ThreadMemberEntityDto_base: import("nestjs-zod").ZodDto<{
    entity: "credential" | "AGENT" | "CONTACT" | "USER";
    entityId: string;
}, z.ZodObjectDef<{
    entity: z.ZodEnum<["USER", "CONTACT", "AGENT", "credential"]>;
    entityId: z.ZodString;
}, "strip", z.ZodTypeAny>, {
    entity: "credential" | "AGENT" | "CONTACT" | "USER";
    entityId: string;
}>;
export declare class ThreadMemberEntityDto extends ThreadMemberEntityDto_base {
}
export type ThreadMemberIdType = z.infer<typeof ThreadMemberIdSchema>;
export type ThreadMemberThreadIdType = z.infer<typeof ThreadMemberThreadIdSchema>;
export type ThreadMemberEntityType = z.infer<typeof ThreadMemberEntitySchema>;
export {};
