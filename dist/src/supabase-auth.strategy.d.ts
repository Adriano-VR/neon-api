import { AuthStrategy } from 'whatsapp-web.js';
export declare class SupabaseAuthStrategy implements AuthStrategy {
    private clientId;
    private rustApiUrl;
    constructor(clientId?: string);
    setup(): Promise<void>;
    beforeBrowserInitialized(): Promise<void>;
    afterBrowserInitialized(): Promise<void>;
    beforeAuth(): Promise<void>;
    afterAuth(): Promise<void>;
    onAuthenticationNeeded(): Promise<{
        failed: boolean;
    }>;
    onAuthSuccess(): Promise<{
        failed: boolean;
    }>;
    onAuthFailure(): Promise<{
        failed: boolean;
    }>;
    onDisconnected(): Promise<{
        failed: boolean;
    }>;
    getAuthEventPayload(): Promise<{}>;
    afterAuthReady(): Promise<void>;
    disconnect(): Promise<void>;
    destroy(): Promise<void>;
    logout(): Promise<void>;
    getAuthInfo(): Promise<any>;
    setAuthInfo(authInfo: any): Promise<void>;
    clearAuthInfo(): Promise<void>;
    isAuthenticated(): Promise<boolean>;
}
