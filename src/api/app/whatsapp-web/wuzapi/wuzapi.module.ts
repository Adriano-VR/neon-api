import { Module, forwardRef } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

// External Modules
import { ContactModule } from '../../../contact/contact.module';
import { CredentialModule } from '../../../credential/credential.module';
import { DialogModule } from '../../../dialog/dialog.module';
import { ThreadModule } from '../../../thread/thread.module';
import { ThreadMemberModule } from '../../../thread_member/thread-member.module';

// Services
import { WuzapiApiService } from './services/wuzapi-api.service';
import { WuzapiService } from './wuzapi.service';

// Admin Module
import { WuzapiAdminController } from './admin/wuzapi-admin.controller';
import { WuzapiAdminService } from './admin/wuzapi-admin.service';

// Session Module
import { WuzapiSessionController } from './session/wuzapi-session.controller';
import { WuzapiSessionService } from './session/wuzapi-session.service';

// Webhook Module
import { WuzapiWebhookController } from './webhook/wuzapi-webhook.controller';
import { WuzapiWebhookService } from './webhook/wuzapi-webhook.service';

// User Module
import { WuzapiUserController } from './user/wuzapi-user.controller';
import { WuzapiUserService } from './user/wuzapi-user.service';

// Chat Module
import { WuzapiChatController } from './chat/wuzapi-chat.controller';
import { WuzapiChatService } from './chat/wuzapi-chat.service';

// Group Module
import { WuzapiGroupController } from './group/wuzapi-group.controller';
import { WuzapiGroupService } from './group/wuzapi-group.service';

// Newsletter Module
import { WuzapiNewsletterController } from './newsletter/wuzapi-newsletter.controller';
import { WuzapiNewsletterService } from './newsletter/wuzapi-newsletter.service';

// Internal Webhook Module
import { InternalWebhookController } from './internal_webhook/internal-webhook.controller';

import { EventModule } from 'src/api/event/event.module';
import { InternalWebhookService } from './internal_webhook/internal-webhook.service';
import { InternalWebhookConnectedEventService } from './internal_webhook/services/internal-webhook-connected-event.service';

// Services
import { AgentVoltService } from 'src/services/agent-volt.service';
import { ContactProcessingService } from 'src/services/contact-processing.service';
import { LocalQueueService } from 'src/services/local-queue.service';
import { WebSocketModule } from 'src/websocket/websocket.module';


/**
 * 🎯 Módulo principal do WuzAPI
 * 
 * Este módulo organiza todos os controllers e services relacionados
 * ao WuzAPI, seguindo uma estrutura modular e bem organizada.
 */
@Module({
    imports: [
        ConfigModule,
        ThreadModule,
        ContactModule,
        DialogModule,
        forwardRef(() => CredentialModule),
        ThreadMemberModule,
        EventModule,
        WebSocketModule,
    ],
    controllers: [
        // Admin
        WuzapiAdminController,

        // Session
        WuzapiSessionController,

        // Webhook
        WuzapiWebhookController,

        // User
        WuzapiUserController,

        // Chat
        WuzapiChatController,

        // Group
        WuzapiGroupController,

        // Newsletter
        WuzapiNewsletterController,

        // Internal Webhook
        InternalWebhookController,
    ],
    providers: [
        // Core Services
        WuzapiService,
        WuzapiApiService,

        // Admin Services
        WuzapiAdminService,

        // Session Services
        WuzapiSessionService,

        // Webhook Services
        WuzapiWebhookService,

        // User Services
        WuzapiUserService,

        // Chat Services
        WuzapiChatService,

        // Group Services
        WuzapiGroupService,

        // Newsletter Services
        WuzapiNewsletterService,

        // Agent Services
        AgentVoltService,

        // Internal Webhook Connected Event Services
        InternalWebhookConnectedEventService,

        // Internal Webhook Services
        InternalWebhookService,

        // Queue Services
        ContactProcessingService,
        LocalQueueService,
    ],
    exports: [
        WuzapiService,
        WuzapiApiService,
        WuzapiAdminService,
    ],
})
export class WuzapiModule { }