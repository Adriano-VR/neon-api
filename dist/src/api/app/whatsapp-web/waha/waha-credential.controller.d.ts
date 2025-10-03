import { WahaIntegrationService } from './waha-credential.service';
export declare class WahaIntegrationController {
    private readonly wahaIntegrationService;
    constructor(wahaIntegrationService: WahaIntegrationService);
    getAllSessions(user: any, credentialId: string): Promise<never[]>;
    createSession(user: any, credentialId: string, body: {
        name: string;
    }): Promise<{
        id: string;
        sessionId: string;
        name: any;
        status: string;
        isActive: boolean;
        me: any;
        assignedWorker: any;
        config: any;
        credentialsWaha: any;
        engine: any;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getSessionDetails(user: any, sessionId: string, credentialId: string): Promise<void>;
    deleteSession(user: any, sessionId: string, credentialId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    setSessionActive(user: any, sessionId: string, credentialId: string, body: {
        isActive: boolean;
    }): Promise<{
        success: boolean;
        session: {
            id: string;
            sessionId: string;
            credentialId: string;
            name: string;
            status: string;
            isActive: boolean;
        };
        message: string;
    }>;
    getQrCode(user: any, sessionId: string, credentialId: string): Promise<import("./waha-qr.service").QRCodeResponse>;
    sendMessage(user: any, sessionId: string, credentialId: string, body: {
        to: string;
        message: string;
    }): Promise<{
        success: boolean;
        messageId: any;
        to: string;
        message: string;
        timestamp: Date;
    }>;
    resetSession(user: any, sessionId: string, credentialId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    requestPairingCode(user: any, sessionId: string, credentialId: string, body: {
        phoneNumber: string;
    }): Promise<{
        pairingCode: string;
        message: string;
    }>;
}
