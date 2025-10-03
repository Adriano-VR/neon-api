import { PrismaService } from '../../prisma/prisma.service';
interface SessionHealth {
    sessionId: string;
    status: string;
    isActive: boolean;
    lastError?: string;
    errorCount: number;
    lastActivity?: Date;
    healthScore: number;
}
export declare class WhatsAppHealthService {
    private prisma;
    private readonly logger;
    private sessionHealthMap;
    constructor(prisma: PrismaService);
    checkSessionHealth(): Promise<void>;
    private generateHealthReport;
    private calculateSessionHealth;
    private analyzeHealthReport;
    private markSessionAsInactive;
    updateSessionErrorCount(sessionId: string, errorCount: number, lastError?: string): void;
    getSessionHealth(sessionId: string): SessionHealth | undefined;
    getOverallHealthReport(): {
        totalSessions: number;
        averageHealthScore: number;
        healthySessions: number;
        warningSessions: number;
        criticalSessions: number;
        overallStatus: string;
        lastUpdated?: undefined;
    } | {
        totalSessions: number;
        averageHealthScore: number;
        healthySessions: number;
        warningSessions: number;
        criticalSessions: number;
        overallStatus: string;
        lastUpdated: string;
    };
    cleanupOldHealthData(): void;
}
export {};
