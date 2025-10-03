import { ConfigService } from '@nestjs/config';
export declare class NeonAuthServiceMock {
    private configService;
    private readonly logger;
    private readonly config;
    constructor(configService: ConfigService);
    createUser(email: string, password?: string, displayName?: string): Promise<{
        id: string;
        email: string;
        displayName: string | undefined;
        emailVerified: boolean;
        createdAt: Date;
    }>;
    getUserByEmail(email: string): Promise<{
        id: string;
        email: string;
        displayName: string;
        emailVerified: boolean;
        createdAt: Date;
    }>;
    getUserById(userId: string): Promise<{
        id: string;
        email: string;
        displayName: string;
        emailVerified: boolean;
        createdAt: Date;
    }>;
    verifyToken(token: string): Promise<{
        userId: string;
        valid: boolean;
        expiresAt: Date;
    }>;
    getConnectedAccount(userId: string, provider: string): Promise<{
        id: string;
        userId: string;
        provider: string;
        createdAt: Date;
    }>;
    getAccessToken(userId: string, provider: string): Promise<{
        accessToken: string;
        expiresAt: Date;
        scopes: string[];
    }>;
}
