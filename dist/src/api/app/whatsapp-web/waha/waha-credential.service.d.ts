import { PrismaService } from '../../../../prisma/prisma.service';
import { WahaQrService } from './waha-qr.service';
export declare class WahaIntegrationService {
    private readonly prisma;
    private readonly wahaQrService;
    private readonly logger;
    private readonly wahaBaseUrl;
    private readonly wahaApiKey;
    constructor(prisma: PrismaService, wahaQrService: WahaQrService);
    getAllSessions(credentialId: string, userId?: string): Promise<never[]>;
    createSession(credentialId: string, name: string, userId?: string): Promise<{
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
    deleteSession(sessionId: string, credentialId: string, userId?: string): Promise<{
        success: boolean;
        message: string;
    }>;
    toggleSessionStatus(sessionId: string, credentialId: string, isActive: boolean, userId?: string): Promise<{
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
    getSessionStatus(sessionId: string, credentialId: string, userId?: string): Promise<{
        success: boolean;
        session: {
            sessionId: string;
            name: string;
            status: string;
            isActive: boolean;
            phoneNumber: string;
            workspaceId: string;
        };
        display: {
            status: string;
            message: string;
            color: string;
            canActivate: boolean;
            canDeactivate: boolean;
        };
        workspace: {
            workspaceId: string;
            hasOtherActiveSessions: boolean;
            otherActiveSessionCount: number;
        };
    }>;
    getSessionDetails(sessionId: string, credentialId: string, userId?: string): Promise<{
        sessionId: string;
        name: string;
        isActive: boolean;
        status: string;
        phoneNumber: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    private verifyIntegrationAccess;
    private mapWahaStatus;
    private getStatusMessage;
    private getStatusColor;
    private createWahaSession;
    private startWahaSession;
    private stopWahaSession;
    private deleteWahaSession;
    private getWahaSessionStatus;
    getSessionQrCode(sessionId: string, credentialId: string, userId?: string): Promise<import("./waha-qr.service").QRCodeResponse>;
    sendMessage(sessionId: string, to: string, message: string, credentialId: string, userId?: string): Promise<{
        success: boolean;
        messageId: any;
        to: string;
        message: string;
        timestamp: Date;
    }>;
}
