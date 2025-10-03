import { WebhookResponse, WebhookSetRequest, WebhookUpdateRequest, WuzapiResponse } from '../types/wuzapi.types';
import { WuzapiWebhookService } from './wuzapi-webhook.service';
export declare class WuzapiWebhookController {
    private readonly wuzapiWebhookService;
    constructor(wuzapiWebhookService: WuzapiWebhookService);
    getWebhook(userToken: string): Promise<WuzapiResponse<WebhookResponse>>;
    setWebhook(userToken: string, webhookDto: WebhookSetRequest): Promise<WuzapiResponse<{
        WebhookURL: string;
        Events: string[];
    }>>;
    updateWebhook(userToken: string, webhookDto: WebhookUpdateRequest): Promise<WuzapiResponse<{
        WebhookURL: string;
        Events: string[];
        active: boolean;
    }>>;
    deleteWebhook(userToken: string): Promise<WuzapiResponse<{
        Details: string;
    }>>;
}
