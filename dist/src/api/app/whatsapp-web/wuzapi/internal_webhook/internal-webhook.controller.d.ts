import { EventService } from 'src/api/event/event.service';
import { InternalWebhookService } from './internal-webhook.service';
export declare class InternalWebhookController {
    private readonly internalWebhookService;
    private readonly eventService;
    constructor(internalWebhookService: InternalWebhookService, eventService: EventService);
    receiveWebhookEvent(eventData: any): Promise<{
        success: boolean;
    }>;
}
