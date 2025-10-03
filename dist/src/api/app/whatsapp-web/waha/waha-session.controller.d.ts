import { WahaSessionService } from './waha-session.service';
export declare class WahaSessionController {
    private readonly wahaSessionService;
    constructor(wahaSessionService: WahaSessionService);
    listSessions(): Promise<any>;
    getSession(sessionId: string): Promise<any>;
    createSession(body: {
        name: string;
        config?: any;
    }): Promise<any>;
    updateSession(sessionId: string, body: {
        config: any;
    }): Promise<any>;
    deleteSession(sessionId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    startSession(sessionId: string): Promise<any>;
    stopSession(sessionId: string): Promise<any>;
    restartSession(sessionId: string): Promise<any>;
    logoutSession(sessionId: string): Promise<any>;
    getScreenshot(sessionId: string, format?: string): Promise<any>;
    getMe(sessionId: string): Promise<any>;
    getQRCode(sessionId: string, format?: string): Promise<any>;
    requestPairingCode(sessionId: string, body: {
        phoneNumber: string;
    }): Promise<any>;
}
