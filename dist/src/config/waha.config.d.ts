export interface WahaConfig {
    baseUrl: string;
    apiKey: string;
    engine: string;
    timeout: number;
    retryAttempts: number;
    webhookUrl?: string;
    webhookEvents: string[];
}
export declare const wahaConfig: WahaConfig;
export declare const wahaHeaders: {
    'X-Api-Key': string;
    'Content-Type': string;
};
export declare const defaultSessionConfig: {
    engine: string;
    webhooks: {
        url: string;
        events: string[];
    }[];
    metadata: {
        description: string;
        created_by: string;
        created_at: string;
    };
};
export declare const wahaEndpoints: {
    sessions: {
        list: string;
        create: string;
        get: (sessionId: string) => string;
        update: (sessionId: string) => string;
        delete: (sessionId: string) => string;
        start: (sessionId: string) => string;
        stop: (sessionId: string) => string;
        restart: (sessionId: string) => string;
        logout: (sessionId: string) => string;
        screenshot: (sessionId: string) => string;
        me: (sessionId: string) => string;
    };
    auth: {
        qr: (sessionId: string) => string;
        requestCode: (sessionId: string) => string;
    };
    messages: {
        sendText: (sessionId: string) => string;
        sendMedia: (sessionId: string) => string;
        sendLocation: (sessionId: string) => string;
        sendContact: (sessionId: string) => string;
        list: (sessionId: string) => string;
        read: (sessionId: string) => string;
        typing: (sessionId: string) => string;
    };
    profile: {
        get: (sessionId: string) => string;
        updatePushName: (sessionId: string) => string;
        updateBusiness: (sessionId: string) => string;
        picture: (sessionId: string) => string;
        status: (sessionId: string) => string;
        contacts: (sessionId: string) => string;
        chats: (sessionId: string) => string;
    };
};
export declare const wahaLogColors: {
    reset: string;
    bright: string;
    red: string;
    green: string;
    yellow: string;
    blue: string;
    magenta: string;
    cyan: string;
};
export declare const wahaSessionStatus: {
    readonly STARTING: "STARTING";
    readonly STARTED: "STARTED";
    readonly STOPPING: "STOPPING";
    readonly STOPPED: "STOPPED";
    readonly WORKING: "WORKING";
    readonly CONNECTED: "CONNECTED";
    readonly CONNECTING: "CONNECTING";
    readonly DISCONNECTED: "DISCONNECTED";
    readonly QR_READY: "QR_READY";
    readonly PAIRING: "PAIRING";
    readonly ERROR: "ERROR";
};
export type WahaSessionStatusType = (typeof wahaSessionStatus)[keyof typeof wahaSessionStatus];
export declare const wahaEngines: {
    readonly WEBJS: "WEBJS";
    readonly GOWS: "GOWS";
    readonly NOWEB: "NOWEB";
    readonly VENOM: "VENOM";
};
export type WahaEngineType = (typeof wahaEngines)[keyof typeof wahaEngines];
export declare const wahaMessageTypes: {
    readonly TEXT: "text";
    readonly IMAGE: "image";
    readonly VIDEO: "video";
    readonly AUDIO: "audio";
    readonly DOCUMENT: "document";
    readonly LOCATION: "location";
    readonly CONTACT: "CONTACT";
    readonly STICKER: "sticker";
};
export type WahaMessageType = (typeof wahaMessageTypes)[keyof typeof wahaMessageTypes];
export declare function validateWahaConfig(): boolean;
export declare function wahaLog(message: string, color?: keyof typeof wahaLogColors, emoji?: string): void;
export declare function wahaRetry<T>(fn: () => Promise<T>, maxAttempts?: number, delay?: number): Promise<T>;
