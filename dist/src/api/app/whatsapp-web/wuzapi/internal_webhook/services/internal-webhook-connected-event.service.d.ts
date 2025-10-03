import { CredentialService } from "src/api/credential/credential.service";
import { WebSocketService } from "src/websocket/websocket.service";
import { WuzapiSessionService } from "../..";
interface InternalWebhookConnectedEvent {
    event: any;
    token: string;
    type: string;
}
export declare class InternalWebhookConnectedEventService {
    private readonly wuzapiSessionService;
    private readonly credentialService;
    private readonly websocketService;
    private readonly logger;
    constructor(wuzapiSessionService: WuzapiSessionService, credentialService: CredentialService, websocketService: WebSocketService);
    handleConnected(eventData: InternalWebhookConnectedEvent): Promise<void>;
}
export {};
