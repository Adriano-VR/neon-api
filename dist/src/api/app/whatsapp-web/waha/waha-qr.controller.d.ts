import { WahaQrService, QRCodeResponse, QRCodeNeededResponse, StartSessionResponse } from './waha-qr.service';
export declare class WahaQrController {
    private readonly wahaQrService;
    private readonly logger;
    constructor(wahaQrService: WahaQrService);
    startSession(sessionId: string, config?: any): Promise<StartSessionResponse>;
    startSessionAndGenerateQR(sessionId: string, config?: any): Promise<QRCodeResponse>;
    generateQRCode(sessionId: string): Promise<QRCodeResponse>;
    checkQRCodeNeeded(sessionId: string): Promise<QRCodeNeededResponse>;
    generateQRCodeIfNeeded(sessionId: string): Promise<QRCodeResponse>;
    waitForQRCode(sessionId: string, maxAttempts?: string, delayMs?: string): Promise<QRCodeResponse>;
    stopSession(sessionId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    clearQRCode(sessionId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    healthCheck(): Promise<{
        status: string;
        service: string;
        timestamp: string;
    }>;
}
