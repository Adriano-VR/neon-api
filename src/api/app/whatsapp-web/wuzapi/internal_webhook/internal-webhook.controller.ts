import { Body, Controller, Post } from '@nestjs/common';
import { EventService } from 'src/api/event/event.service';
import { InternalWebhookService } from './internal-webhook.service';

/**
 * 🎯 Controller para webhook interno
 * 
 * Recebe e processa eventos via webhook interno
 */
@Controller('wuzapi/internal-webhook')
export class InternalWebhookController {
    constructor(private readonly internalWebhookService: InternalWebhookService, private readonly eventService: EventService) { }

    @Post()
    async receiveWebhookEvent(@Body() eventData: any): Promise<{ success: boolean }> {

        this.eventService.create({
            origin: 'wuzapi',
            type: 'webhook',
            data: eventData,
        }).catch((error) => {
            console.error('❌ Erro ao criar evento:', error);
        });

        this.internalWebhookService.logEvent(eventData);
        return { success: true };
    }
}