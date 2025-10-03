import { z } from 'zod';
export declare const RequestBodyWebhookSchema: z.ZodObject<{
    session_id: z.ZodOptional<z.ZodString>;
    sender: z.ZodObject<{
        entity: z.ZodEnum<["USER", "CONTACT", "AGENT", "credential"]>;
        identifier: z.ZodString;
        app: z.ZodEnum<["WEB_CHAT", "WHATSAPP_WEB", "WHATSAPP_API", "INSTAGRAM", "TELEGRAM", "AGENT"]>;
    }, "strip", z.ZodTypeAny, {
        app: "INSTAGRAM" | "TELEGRAM" | "AGENT" | "WEB_CHAT" | "WHATSAPP_WEB" | "WHATSAPP_API";
        entity: "credential" | "AGENT" | "CONTACT" | "USER";
        identifier: string;
    }, {
        app: "INSTAGRAM" | "TELEGRAM" | "AGENT" | "WEB_CHAT" | "WHATSAPP_WEB" | "WHATSAPP_API";
        entity: "credential" | "AGENT" | "CONTACT" | "USER";
        identifier: string;
    }>;
    destination: z.ZodObject<{
        entity: z.ZodEnum<["USER", "CONTACT", "AGENT", "credential"]>;
        identifier: z.ZodString;
        app: z.ZodEnum<["WEB_CHAT", "WHATSAPP_WEB", "WHATSAPP_API", "INSTAGRAM", "TELEGRAM", "AGENT"]>;
    }, "strip", z.ZodTypeAny, {
        app: "INSTAGRAM" | "TELEGRAM" | "AGENT" | "WEB_CHAT" | "WHATSAPP_WEB" | "WHATSAPP_API";
        entity: "credential" | "AGENT" | "CONTACT" | "USER";
        identifier: string;
    }, {
        app: "INSTAGRAM" | "TELEGRAM" | "AGENT" | "WEB_CHAT" | "WHATSAPP_WEB" | "WHATSAPP_API";
        entity: "credential" | "AGENT" | "CONTACT" | "USER";
        identifier: string;
    }>;
    content: z.ZodObject<{
        type: z.ZodEnum<["TEXT", "IMAGE", "VIDEO", "AUDIO", "FILE"]>;
        payload: z.ZodObject<{
            text: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            text: string;
        }, {
            text: string;
        }>;
    }, "strip", z.ZodTypeAny, {
        type: "TEXT" | "IMAGE" | "VIDEO" | "AUDIO" | "FILE";
        payload: {
            text: string;
        };
    }, {
        type: "TEXT" | "IMAGE" | "VIDEO" | "AUDIO" | "FILE";
        payload: {
            text: string;
        };
    }>;
    metadata: z.ZodAny;
    timestamp: z.ZodString;
}, "strip", z.ZodTypeAny, {
    timestamp: string;
    content: {
        type: "TEXT" | "IMAGE" | "VIDEO" | "AUDIO" | "FILE";
        payload: {
            text: string;
        };
    };
    sender: {
        app: "INSTAGRAM" | "TELEGRAM" | "AGENT" | "WEB_CHAT" | "WHATSAPP_WEB" | "WHATSAPP_API";
        entity: "credential" | "AGENT" | "CONTACT" | "USER";
        identifier: string;
    };
    destination: {
        app: "INSTAGRAM" | "TELEGRAM" | "AGENT" | "WEB_CHAT" | "WHATSAPP_WEB" | "WHATSAPP_API";
        entity: "credential" | "AGENT" | "CONTACT" | "USER";
        identifier: string;
    };
    metadata?: any;
    session_id?: string | undefined;
}, {
    timestamp: string;
    content: {
        type: "TEXT" | "IMAGE" | "VIDEO" | "AUDIO" | "FILE";
        payload: {
            text: string;
        };
    };
    sender: {
        app: "INSTAGRAM" | "TELEGRAM" | "AGENT" | "WEB_CHAT" | "WHATSAPP_WEB" | "WHATSAPP_API";
        entity: "credential" | "AGENT" | "CONTACT" | "USER";
        identifier: string;
    };
    destination: {
        app: "INSTAGRAM" | "TELEGRAM" | "AGENT" | "WEB_CHAT" | "WHATSAPP_WEB" | "WHATSAPP_API";
        entity: "credential" | "AGENT" | "CONTACT" | "USER";
        identifier: string;
    };
    metadata?: any;
    session_id?: string | undefined;
}>;
export type RequestBodyWebhookType = z.infer<typeof RequestBodyWebhookSchema>;
