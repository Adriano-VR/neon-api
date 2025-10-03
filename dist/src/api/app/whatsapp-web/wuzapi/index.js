"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WuzapiNewsletterService = exports.WuzapiNewsletterController = exports.WuzapiGroupService = exports.WuzapiGroupController = exports.WuzapiChatService = exports.WuzapiChatController = exports.WuzapiUserService = exports.WuzapiUserController = exports.WuzapiWebhookService = exports.WuzapiWebhookController = exports.WuzapiSessionService = exports.WuzapiSessionController = exports.WuzapiAdminService = exports.WuzapiAdminController = exports.WuzapiApiService = exports.WuzapiService = exports.WuzapiModule = void 0;
var wuzapi_module_1 = require("./wuzapi.module");
Object.defineProperty(exports, "WuzapiModule", { enumerable: true, get: function () { return wuzapi_module_1.WuzapiModule; } });
var wuzapi_service_1 = require("./wuzapi.service");
Object.defineProperty(exports, "WuzapiService", { enumerable: true, get: function () { return wuzapi_service_1.WuzapiService; } });
var wuzapi_api_service_1 = require("./services/wuzapi-api.service");
Object.defineProperty(exports, "WuzapiApiService", { enumerable: true, get: function () { return wuzapi_api_service_1.WuzapiApiService; } });
__exportStar(require("./types/wuzapi.types"), exports);
var wuzapi_admin_controller_1 = require("./admin/wuzapi-admin.controller");
Object.defineProperty(exports, "WuzapiAdminController", { enumerable: true, get: function () { return wuzapi_admin_controller_1.WuzapiAdminController; } });
var wuzapi_admin_service_1 = require("./admin/wuzapi-admin.service");
Object.defineProperty(exports, "WuzapiAdminService", { enumerable: true, get: function () { return wuzapi_admin_service_1.WuzapiAdminService; } });
var wuzapi_session_controller_1 = require("./session/wuzapi-session.controller");
Object.defineProperty(exports, "WuzapiSessionController", { enumerable: true, get: function () { return wuzapi_session_controller_1.WuzapiSessionController; } });
var wuzapi_session_service_1 = require("./session/wuzapi-session.service");
Object.defineProperty(exports, "WuzapiSessionService", { enumerable: true, get: function () { return wuzapi_session_service_1.WuzapiSessionService; } });
var wuzapi_webhook_controller_1 = require("./webhook/wuzapi-webhook.controller");
Object.defineProperty(exports, "WuzapiWebhookController", { enumerable: true, get: function () { return wuzapi_webhook_controller_1.WuzapiWebhookController; } });
var wuzapi_webhook_service_1 = require("./webhook/wuzapi-webhook.service");
Object.defineProperty(exports, "WuzapiWebhookService", { enumerable: true, get: function () { return wuzapi_webhook_service_1.WuzapiWebhookService; } });
var wuzapi_user_controller_1 = require("./user/wuzapi-user.controller");
Object.defineProperty(exports, "WuzapiUserController", { enumerable: true, get: function () { return wuzapi_user_controller_1.WuzapiUserController; } });
var wuzapi_user_service_1 = require("./user/wuzapi-user.service");
Object.defineProperty(exports, "WuzapiUserService", { enumerable: true, get: function () { return wuzapi_user_service_1.WuzapiUserService; } });
var wuzapi_chat_controller_1 = require("./chat/wuzapi-chat.controller");
Object.defineProperty(exports, "WuzapiChatController", { enumerable: true, get: function () { return wuzapi_chat_controller_1.WuzapiChatController; } });
var wuzapi_chat_service_1 = require("./chat/wuzapi-chat.service");
Object.defineProperty(exports, "WuzapiChatService", { enumerable: true, get: function () { return wuzapi_chat_service_1.WuzapiChatService; } });
var wuzapi_group_controller_1 = require("./group/wuzapi-group.controller");
Object.defineProperty(exports, "WuzapiGroupController", { enumerable: true, get: function () { return wuzapi_group_controller_1.WuzapiGroupController; } });
var wuzapi_group_service_1 = require("./group/wuzapi-group.service");
Object.defineProperty(exports, "WuzapiGroupService", { enumerable: true, get: function () { return wuzapi_group_service_1.WuzapiGroupService; } });
var wuzapi_newsletter_controller_1 = require("./newsletter/wuzapi-newsletter.controller");
Object.defineProperty(exports, "WuzapiNewsletterController", { enumerable: true, get: function () { return wuzapi_newsletter_controller_1.WuzapiNewsletterController; } });
var wuzapi_newsletter_service_1 = require("./newsletter/wuzapi-newsletter.service");
Object.defineProperty(exports, "WuzapiNewsletterService", { enumerable: true, get: function () { return wuzapi_newsletter_service_1.WuzapiNewsletterService; } });
//# sourceMappingURL=index.js.map