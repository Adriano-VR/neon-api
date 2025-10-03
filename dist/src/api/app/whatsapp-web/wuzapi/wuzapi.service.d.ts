import { WuzapiApiService } from './services/wuzapi-api.service';
export declare class WuzapiService {
    private readonly wuzapiApiService;
    private readonly logger;
    constructor(wuzapiApiService: WuzapiApiService);
    getApiService(): WuzapiApiService;
    isConfigured(): boolean;
    getConfiguration(): {
        baseUrl: string;
        configured: boolean;
    };
}
