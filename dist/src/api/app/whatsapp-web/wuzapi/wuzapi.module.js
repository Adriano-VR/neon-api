"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WuzapiModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const contact_module_1 = require("../../../contact/contact.module");
const credential_module_1 = require("../../../credential/credential.module");
const dialog_module_1 = require("../../../dialog/dialog.module");
const thread_module_1 = require("../../../thread/thread.module");
const thread_member_module_1 = require("../../../thread_member/thread-member.module");
const wuzapi_api_service_1 = require("./services/wuzapi-api.service");
const wuzapi_service_1 = require("./wuzapi.service");
const wuzapi_admin_controller_1 = require("./admin/wuzapi-admin.controller");
const wuzapi_admin_service_1 = require("./admin/wuzapi-admin.service");
const wuzapi_session_controller_1 = require("./session/wuzapi-session.controller");
const wuzapi_session_service_1 = require("./session/wuzapi-session.service");
const wuzapi_webhook_controller_1 = require("./webhook/wuzapi-webhook.controller");
const wuzapi_webhook_service_1 = require("./webhook/wuzapi-webhook.service");
const wuzapi_user_controller_1 = require("./user/wuzapi-user.controller");
const wuzapi_user_service_1 = require("./user/wuzapi-user.service");
const wuzapi_chat_controller_1 = require("./chat/wuzapi-chat.controller");
const wuzapi_chat_service_1 = require("./chat/wuzapi-chat.service");
const wuzapi_group_controller_1 = require("./group/wuzapi-group.controller");
const wuzapi_group_service_1 = require("./group/wuzapi-group.service");
const wuzapi_newsletter_controller_1 = require("./newsletter/wuzapi-newsletter.controller");
const wuzapi_newsletter_service_1 = require("./newsletter/wuzapi-newsletter.service");
const internal_webhook_controller_1 = require("./internal_webhook/internal-webhook.controller");
const event_module_1 = require("../../../event/event.module");
const internal_webhook_service_1 = require("./internal_webhook/internal-webhook.service");
const internal_webhook_connected_event_service_1 = require("./internal_webhook/services/internal-webhook-connected-event.service");
const agent_volt_service_1 = require("../../../../services/agent-volt.service");
const contact_processing_service_1 = require("../../../../services/contact-processing.service");
const local_queue_service_1 = require("../../../../services/local-queue.service");
const websocket_module_1 = require("../../../../websocket/websocket.module");
let WuzapiModule = class WuzapiModule {
};
exports.WuzapiModule = WuzapiModule;
exports.WuzapiModule = WuzapiModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule,
            thread_module_1.ThreadModule,
            contact_module_1.ContactModule,
            dialog_module_1.DialogModule,
            (0, common_1.forwardRef)(() => credential_module_1.CredentialModule),
            thread_member_module_1.ThreadMemberModule,
            event_module_1.EventModule,
            websocket_module_1.WebSocketModule,
        ],
        controllers: [
            wuzapi_admin_controller_1.WuzapiAdminController,
            wuzapi_session_controller_1.WuzapiSessionController,
            wuzapi_webhook_controller_1.WuzapiWebhookController,
            wuzapi_user_controller_1.WuzapiUserController,
            wuzapi_chat_controller_1.WuzapiChatController,
            wuzapi_group_controller_1.WuzapiGroupController,
            wuzapi_newsletter_controller_1.WuzapiNewsletterController,
            internal_webhook_controller_1.InternalWebhookController,
        ],
        providers: [
            wuzapi_service_1.WuzapiService,
            wuzapi_api_service_1.WuzapiApiService,
            wuzapi_admin_service_1.WuzapiAdminService,
            wuzapi_session_service_1.WuzapiSessionService,
            wuzapi_webhook_service_1.WuzapiWebhookService,
            wuzapi_user_service_1.WuzapiUserService,
            wuzapi_chat_service_1.WuzapiChatService,
            wuzapi_group_service_1.WuzapiGroupService,
            wuzapi_newsletter_service_1.WuzapiNewsletterService,
            agent_volt_service_1.AgentVoltService,
            internal_webhook_connected_event_service_1.InternalWebhookConnectedEventService,
            internal_webhook_service_1.InternalWebhookService,
            contact_processing_service_1.ContactProcessingService,
            local_queue_service_1.LocalQueueService,
        ],
        exports: [
            wuzapi_service_1.WuzapiService,
            wuzapi_api_service_1.WuzapiApiService,
            wuzapi_admin_service_1.WuzapiAdminService,
        ],
    })
], WuzapiModule);
//# sourceMappingURL=wuzapi.module.js.map