import { ConfigService } from '@nestjs/config';
export declare class NeonAuthService {
    private configService;
    private readonly logger;
    private readonly config;
    constructor(configService: ConfigService);
    private isMockMode;
    private makeRequest;
    private getMockResponse;
    createUser(email: string, password?: string, displayName?: string): Promise<any>;
    getUserByEmail(email: string): Promise<any>;
    getUserById(userId: string): Promise<any>;
    updateUser(userId: string, updates: {
        email?: string;
        displayName?: string;
        emailVerified?: boolean;
    }): Promise<any>;
    deleteUser(userId: string): Promise<void>;
    verifyToken(token: string): Promise<any>;
    createSession(userId: string): Promise<any>;
    getConnectedAccount(userId: string, provider: string): Promise<any>;
    getAccessToken(userId: string, provider: string): Promise<any>;
}
