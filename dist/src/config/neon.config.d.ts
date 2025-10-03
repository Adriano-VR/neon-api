import { ConfigService } from '@nestjs/config';
export declare const createNeonConfig: (configService: ConfigService) => {
    databaseUrl: string;
    directUrl: string | undefined;
    connectionPooling: boolean;
    branching: string;
    maxConnections: number;
    connectionTimeout: number;
};
export declare const validateNeonExtensions: (prisma: any) => Promise<void>;
export declare const testNeonUuidPower: (prisma: any) => Promise<boolean>;
export declare const getNeonDevelopmentConfig: () => {
    branch: string;
    debug: boolean;
    logQueries: boolean;
    uuidConfig: {
        provider: string;
        function: string;
        performance: string;
        uniqueness: string;
    };
};
