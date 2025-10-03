import { ConfigService } from '@nestjs/config';
export interface NeonAuthConfig {
    projectId: string;
    secretKey: string;
    publicKey: string;
    baseUrl: string;
}
export declare const createNeonAuthConfig: (configService: ConfigService) => NeonAuthConfig;
