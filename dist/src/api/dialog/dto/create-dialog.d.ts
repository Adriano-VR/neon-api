import { z } from 'zod';
export interface DialogContent {
    type: 'TEXT' | 'IMAGE' | 'VIDEO' | 'AUDIO' | 'DOCUMENT' | 'LOCATION' | 'CONTACT' | 'FILE';
    text?: string;
    payload?: any;
    [key: string]: any;
}
export declare const CreateDialogSchema: z.ZodObject<{
    threadId: z.ZodOptional<z.ZodString>;
    sessionId: z.ZodOptional<z.ZodString>;
    sender: z.ZodOptional<z.ZodObject<{
        entity: z.ZodEnum<["USER", "AGENT", "TASK", "SYSTEM", "CONTACT", "CREDENTIAL"]>;
        identifier: z.ZodString;
        name: z.ZodOptional<z.ZodString>;
        app: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        entity: "TASK" | "AGENT" | "CONTACT" | "USER" | "SYSTEM" | "CREDENTIAL";
        identifier: string;
        name?: string | undefined;
        app?: string | undefined;
    }, {
        entity: "TASK" | "AGENT" | "CONTACT" | "USER" | "SYSTEM" | "CREDENTIAL";
        identifier: string;
        name?: string | undefined;
        app?: string | undefined;
    }>>;
    destination: z.ZodOptional<z.ZodObject<{
        entity: z.ZodEnum<["USER", "AGENT", "TASK", "SYSTEM", "CONTACT", "CREDENTIAL"]>;
        identifier: z.ZodString;
        name: z.ZodOptional<z.ZodString>;
        app: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        entity: "TASK" | "AGENT" | "CONTACT" | "USER" | "SYSTEM" | "CREDENTIAL";
        identifier: string;
        name?: string | undefined;
        app?: string | undefined;
    }, {
        entity: "TASK" | "AGENT" | "CONTACT" | "USER" | "SYSTEM" | "CREDENTIAL";
        identifier: string;
        name?: string | undefined;
        app?: string | undefined;
    }>>;
    content: z.ZodDefault<z.ZodObject<{
        type: z.ZodEnum<["TEXT", "IMAGE", "VIDEO", "AUDIO", "DOCUMENT", "LOCATION", "CONTACT", "FILE"]>;
        text: z.ZodOptional<z.ZodString>;
        payload: z.ZodOptional<z.ZodAny>;
    }, "strip", z.ZodTypeAny, {
        type: "CONTACT" | "TEXT" | "IMAGE" | "VIDEO" | "AUDIO" | "DOCUMENT" | "LOCATION" | "FILE";
        text?: string | undefined;
        payload?: any;
    }, {
        type: "CONTACT" | "TEXT" | "IMAGE" | "VIDEO" | "AUDIO" | "DOCUMENT" | "LOCATION" | "FILE";
        text?: string | undefined;
        payload?: any;
    }>>;
    metadata: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>;
    timestamp: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodDate]>;
}, "strip", z.ZodTypeAny, {
    metadata: Record<string, any>;
    content: {
        type: "CONTACT" | "TEXT" | "IMAGE" | "VIDEO" | "AUDIO" | "DOCUMENT" | "LOCATION" | "FILE";
        text?: string | undefined;
        payload?: any;
    };
    timestamp?: string | Date | undefined;
    sessionId?: string | undefined;
    threadId?: string | undefined;
    sender?: {
        entity: "TASK" | "AGENT" | "CONTACT" | "USER" | "SYSTEM" | "CREDENTIAL";
        identifier: string;
        name?: string | undefined;
        app?: string | undefined;
    } | undefined;
    destination?: {
        entity: "TASK" | "AGENT" | "CONTACT" | "USER" | "SYSTEM" | "CREDENTIAL";
        identifier: string;
        name?: string | undefined;
        app?: string | undefined;
    } | undefined;
}, {
    metadata?: Record<string, any> | undefined;
    timestamp?: string | Date | undefined;
    content?: {
        type: "CONTACT" | "TEXT" | "IMAGE" | "VIDEO" | "AUDIO" | "DOCUMENT" | "LOCATION" | "FILE";
        text?: string | undefined;
        payload?: any;
    } | undefined;
    sessionId?: string | undefined;
    threadId?: string | undefined;
    sender?: {
        entity: "TASK" | "AGENT" | "CONTACT" | "USER" | "SYSTEM" | "CREDENTIAL";
        identifier: string;
        name?: string | undefined;
        app?: string | undefined;
    } | undefined;
    destination?: {
        entity: "TASK" | "AGENT" | "CONTACT" | "USER" | "SYSTEM" | "CREDENTIAL";
        identifier: string;
        name?: string | undefined;
        app?: string | undefined;
    } | undefined;
}>;
declare const CreateDialogDto_base: import("nestjs-zod").ZodDto<{
    metadata: Record<string, any>;
    content: {
        type: "CONTACT" | "TEXT" | "IMAGE" | "VIDEO" | "AUDIO" | "DOCUMENT" | "LOCATION" | "FILE";
        text?: string | undefined;
        payload?: any;
    };
    timestamp?: string | Date | undefined;
    sessionId?: string | undefined;
    threadId?: string | undefined;
    sender?: {
        entity: "TASK" | "AGENT" | "CONTACT" | "USER" | "SYSTEM" | "CREDENTIAL";
        identifier: string;
        name?: string | undefined;
        app?: string | undefined;
    } | undefined;
    destination?: {
        entity: "TASK" | "AGENT" | "CONTACT" | "USER" | "SYSTEM" | "CREDENTIAL";
        identifier: string;
        name?: string | undefined;
        app?: string | undefined;
    } | undefined;
}, z.ZodObjectDef<{
    threadId: z.ZodOptional<z.ZodString>;
    sessionId: z.ZodOptional<z.ZodString>;
    sender: z.ZodOptional<z.ZodObject<{
        entity: z.ZodEnum<["USER", "AGENT", "TASK", "SYSTEM", "CONTACT", "CREDENTIAL"]>;
        identifier: z.ZodString;
        name: z.ZodOptional<z.ZodString>;
        app: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        entity: "TASK" | "AGENT" | "CONTACT" | "USER" | "SYSTEM" | "CREDENTIAL";
        identifier: string;
        name?: string | undefined;
        app?: string | undefined;
    }, {
        entity: "TASK" | "AGENT" | "CONTACT" | "USER" | "SYSTEM" | "CREDENTIAL";
        identifier: string;
        name?: string | undefined;
        app?: string | undefined;
    }>>;
    destination: z.ZodOptional<z.ZodObject<{
        entity: z.ZodEnum<["USER", "AGENT", "TASK", "SYSTEM", "CONTACT", "CREDENTIAL"]>;
        identifier: z.ZodString;
        name: z.ZodOptional<z.ZodString>;
        app: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        entity: "TASK" | "AGENT" | "CONTACT" | "USER" | "SYSTEM" | "CREDENTIAL";
        identifier: string;
        name?: string | undefined;
        app?: string | undefined;
    }, {
        entity: "TASK" | "AGENT" | "CONTACT" | "USER" | "SYSTEM" | "CREDENTIAL";
        identifier: string;
        name?: string | undefined;
        app?: string | undefined;
    }>>;
    content: z.ZodDefault<z.ZodObject<{
        type: z.ZodEnum<["TEXT", "IMAGE", "VIDEO", "AUDIO", "DOCUMENT", "LOCATION", "CONTACT", "FILE"]>;
        text: z.ZodOptional<z.ZodString>;
        payload: z.ZodOptional<z.ZodAny>;
    }, "strip", z.ZodTypeAny, {
        type: "CONTACT" | "TEXT" | "IMAGE" | "VIDEO" | "AUDIO" | "DOCUMENT" | "LOCATION" | "FILE";
        text?: string | undefined;
        payload?: any;
    }, {
        type: "CONTACT" | "TEXT" | "IMAGE" | "VIDEO" | "AUDIO" | "DOCUMENT" | "LOCATION" | "FILE";
        text?: string | undefined;
        payload?: any;
    }>>;
    metadata: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>;
    timestamp: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodDate]>;
}, "strip", z.ZodTypeAny>, {
    metadata?: Record<string, any> | undefined;
    timestamp?: string | Date | undefined;
    content?: {
        type: "CONTACT" | "TEXT" | "IMAGE" | "VIDEO" | "AUDIO" | "DOCUMENT" | "LOCATION" | "FILE";
        text?: string | undefined;
        payload?: any;
    } | undefined;
    sessionId?: string | undefined;
    threadId?: string | undefined;
    sender?: {
        entity: "TASK" | "AGENT" | "CONTACT" | "USER" | "SYSTEM" | "CREDENTIAL";
        identifier: string;
        name?: string | undefined;
        app?: string | undefined;
    } | undefined;
    destination?: {
        entity: "TASK" | "AGENT" | "CONTACT" | "USER" | "SYSTEM" | "CREDENTIAL";
        identifier: string;
        name?: string | undefined;
        app?: string | undefined;
    } | undefined;
}>;
export declare class CreateDialogDto extends CreateDialogDto_base {
}
export type CreateDialogType = z.infer<typeof CreateDialogSchema>;
export {};
