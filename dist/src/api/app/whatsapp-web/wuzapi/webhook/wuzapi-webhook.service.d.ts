import { WuzapiApiService } from '../services/wuzapi-api.service';
import { WebhookResponse, WebhookSetRequest, WebhookUpdateRequest, WuzapiResponse } from '../types/wuzapi.types';
export declare class WuzapiWebhookService {
    private readonly wuzapiApiService;
    private readonly logger;
    constructor(wuzapiApiService: WuzapiApiService);
    getWebhook(userToken: string): Promise<WuzapiResponse<WebhookResponse>>;
    setWebhook(userToken: string, webhookData: WebhookSetRequest): Promise<WuzapiResponse<{
        WebhookURL: string;
        Events: string[];
    }>>;
    updateWebhook(userToken: string, webhookData: WebhookUpdateRequest): Promise<WuzapiResponse<{
        WebhookURL: string;
        Events: string[];
        active: boolean;
    }>>;
    deleteWebhook(userToken: string): Promise<WuzapiResponse<{
        Details: string;
    }>>;
}
