import { Injectable, Logger } from "@nestjs/common";
import { CredentialService } from "src/api/credential/credential.service";
import { WebSocketService } from "src/websocket/websocket.service";
import { WuzapiSessionService } from "../..";
import { sanitizeWhatsAppNumber } from "../../utils/whatsapp-number.utils";

interface InternalWebhookConnectedEvent {
    event: any;
    token: string;
    type: string;
}





@Injectable()
export class InternalWebhookConnectedEventService {

    private readonly logger: Logger;

    constructor(
        private readonly wuzapiSessionService: WuzapiSessionService,
        private readonly credentialService: CredentialService,
        private readonly websocketService: WebSocketService
    ) {
        this.logger = new Logger(InternalWebhookConnectedEventService.name);
    }

    async handleConnected(eventData: InternalWebhookConnectedEvent) {
        console.log("Connected event", eventData);

        const credential = await this.credentialService.findByWuzapiToken(
            eventData.token,
        );
        console.log('Agente da Credencial:', credential?.agent?.id);

        if (!credential?.settings?.token) {
            this.logger.error('Token não encontrado para a credencial:', eventData.token);
            return;
        }

        const status = await this.wuzapiSessionService.getStatus(credential?.settings?.token as string);

        console.log('Status da sessão:', status);
        this.credentialService.update(credential.id, {
            settings: {
                ...credential?.settings,
                number: sanitizeWhatsAppNumber(status.data?.jid),
            },
        });

        // Emitir evento WebSocket para notificar sobre atualização da credencial
        await this.websocketService.emitCustomEvent('all', null, 'whatsapp_credential_updated', {
            credentialId: credential.id,
            token: credential.settings?.token,
            whatsappNumber: sanitizeWhatsAppNumber(status.data?.jid),
            agentId: credential.agent?.id,
            workspaceId: credential.workspaceId,
            timestamp: new Date().toISOString(),
        });

        this.logger.log(`Evento whatsapp_credential_updated emitido para credencial ${credential.id}`);

    }
}
