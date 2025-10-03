export declare class WahaQrService {
    private readonly logger;
    private readonly axiosInstance;
    constructor();
    startSession(sessionId: string, config?: any): Promise<StartSessionResponse>;
    generateQRCode(sessionId: string): Promise<QRCodeResponse>;
    startSessionAndGenerateQR(sessionId: string, config?: any): Promise<QRCodeResponse>;
    needsQRCode(sessionId: string): Promise<QRCodeNeededResponse>;
    generateQRCodeIfNeeded(sessionId: string): Promise<QRCodeResponse>;
    waitForQRCode(sessionId: string, maxAttempts?: number, delayMs?: number): Promise<QRCodeResponse>;
    stopSession(sessionId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    clearQRCode(sessionId: string): Promise<{
        success: boolean;
        message: string;
    }>;
}
export interface QRCodeResponse {
    success: boolean;
    sessionId: string;
    qrCode?: string;
    qrCodeUrl?: string;
    expiresAt?: string;
    status?: string;
    error?: string;
    message: string;
}
export interface QRCodeNeededResponse {
    sessionId: string;
    needsQR: boolean;
    status: string;
    error?: string;
    message: string;
}
export interface StartSessionResponse {
    success: boolean;
    sessionId: string;
    session?: any;
    error?: string;
    message: string;
}
