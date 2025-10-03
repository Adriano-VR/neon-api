import type { Response } from 'express';
export declare class DocsController {
    redirectToDocs(res: Response): Promise<void>;
    getApiInfo(): Promise<{
        name: string;
        version: string;
        description: string;
        endpoints: {
            auth: string;
            profile: string;
            docs: string;
        };
        documentation: string;
        features: string[];
        technologies: string[];
    }>;
    getHealth(): Promise<{
        status: string;
        timestamp: string;
        uptime: number;
        environment: string;
        version: string;
    }>;
}
