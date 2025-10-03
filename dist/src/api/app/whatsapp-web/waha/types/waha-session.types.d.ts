export type WahaEngine = 'WEBJS' | 'GOWS' | 'NOWEB' | 'VENOM';
export type SessionStatus = 'CONNECTED' | 'DISCONNECTED' | 'QR_CODE' | 'ERROR' | 'STARTING' | 'STOPPING';
export interface SessionConfig {
    engine?: WahaEngine;
    proxy?: {
        host: string;
        port: number;
        username?: string;
        password?: string;
    };
    webhook?: {
        url: string;
        events?: string[];
    };
    browser?: {
        headless?: boolean;
        userAgent?: string;
    };
    timeout?: number;
    retryAttempts?: number;
}
export interface WahaSession {
    id: string;
    status: SessionStatus;
    engine: WahaEngine;
    createdAt: string;
    updatedAt: string;
    config?: SessionConfig;
    qrCode?: string;
    error?: {
        message: string;
        code: string;
        timestamp: string;
    };
    stats?: {
        messagesSent: number;
        messagesReceived: number;
        lastActivity: string;
    };
}
export interface CreateSessionRequest {
    sessionId: string;
    config?: SessionConfig;
}
export interface CreateSessionResponse {
    session: WahaSession;
    qrCode?: string;
    message?: string;
}
export interface SessionStatusResponse {
    session: WahaSession;
    isConnected: boolean;
    canSendMessages: boolean;
}
export interface DeleteSessionResponse {
    success: boolean;
    message: string;
}
