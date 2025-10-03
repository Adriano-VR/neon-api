/**
 * 🎯 WuzAPI - Módulo de Integração WhatsApp
 * 
 * Este arquivo centraliza todas as exportações do módulo WuzAPI,
 * facilitando as importações e mantendo a organização do código.
 */

// Core Module
export { WuzapiModule } from './wuzapi.module';
export { WuzapiService } from './wuzapi.service';

// API Service
export { WuzapiApiService } from './services/wuzapi-api.service';

// Types
export * from './types/wuzapi.types';

// Admin
export { WuzapiAdminController } from './admin/wuzapi-admin.controller';
export { WuzapiAdminService } from './admin/wuzapi-admin.service';

// Session
export { WuzapiSessionController } from './session/wuzapi-session.controller';
export { WuzapiSessionService } from './session/wuzapi-session.service';

// Webhook
export { WuzapiWebhookController } from './webhook/wuzapi-webhook.controller';
export { WuzapiWebhookService } from './webhook/wuzapi-webhook.service';

// User
export { WuzapiUserController } from './user/wuzapi-user.controller';
export { WuzapiUserService } from './user/wuzapi-user.service';

// Chat
export { WuzapiChatController } from './chat/wuzapi-chat.controller';
export { WuzapiChatService } from './chat/wuzapi-chat.service';

// Group
export { WuzapiGroupController } from './group/wuzapi-group.controller';
export { WuzapiGroupService } from './group/wuzapi-group.service';

// Newsletter
export { WuzapiNewsletterController } from './newsletter/wuzapi-newsletter.controller';
export { WuzapiNewsletterService } from './newsletter/wuzapi-newsletter.service';
