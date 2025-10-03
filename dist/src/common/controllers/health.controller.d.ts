import { WhatsAppHealthService } from '../services/whatsapp-health.service';
import { PrismaService } from '../../prisma/prisma.service';
export declare class HealthController {
    private readonly whatsAppHealthService;
    private readonly prisma;
    private readonly logger;
    constructor(whatsAppHealthService: WhatsAppHealthService, prisma: PrismaService);
    getWhatsAppHealth(): Promise<{
        success: boolean;
        data: {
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
        timestamp: string;
        error?: undefined;
    } | {
        success: boolean;
        error: string;
        timestamp: string;
        data?: undefined;
    }>;
    getWhatsAppSessionsHealth(): Promise<{
        success: boolean;
        data: {
            overall: {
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
            sessions: never[];
        };
        timestamp: string;
        error?: undefined;
    } | {
        success: boolean;
        error: string;
        timestamp: string;
        data?: undefined;
    }>;
    getGeneralHealth(): Promise<{
        success: boolean;
        data: {
            status: string;
            services: {
                whatsapp: {
                    status: string;
                    sessions: {
                        total: number;
                        healthy: number;
                        warning: number;
                        critical: number;
                    };
                    averageHealthScore: number;
                };
            };
            timestamp: string;
        };
        status?: undefined;
        error?: undefined;
        timestamp?: undefined;
    } | {
        success: boolean;
        status: string;
        error: string;
        timestamp: string;
        data?: undefined;
    }>;
}
