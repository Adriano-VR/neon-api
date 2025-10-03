"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var InternalWebhookConnectedEventService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.InternalWebhookConnectedEventService = void 0;
const common_1 = require("@nestjs/common");
const credential_service_1 = require("../../../../../credential/credential.service");
const websocket_service_1 = require("../../../../../../websocket/websocket.service");
const __1 = require("../..");
const whatsapp_number_utils_1 = require("../../utils/whatsapp-number.utils");
let InternalWebhookConnectedEventService = InternalWebhookConnectedEventService_1 = class InternalWebhookConnectedEventService {
    constructor(wuzapiSessionService, credentialService, websocketService) {
        this.wuzapiSessionService = wuzapiSessionService;
        this.credentialService = credentialService;
        this.websocketService = websocketService;
        this.logger = new common_1.Logger(InternalWebhookConnectedEventService_1.name);
    }
    handleConnected(eventData) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g;
            console.log("Connected event", eventData);
            const credential = yield this.credentialService.findByWuzapiToken(eventData.token);
            console.log('Agente da Credencial:', (_a = credential === null || credential === void 0 ? void 0 : credential.agent) === null || _a === void 0 ? void 0 : _a.id);
            if (!((_b = credential === null || credential === void 0 ? void 0 : credential.settings) === null || _b === void 0 ? void 0 : _b.token)) {
                this.logger.error('Token não encontrado para a credencial:', eventData.token);
                return;
            }
            const status = yield this.wuzapiSessionService.getStatus((_c = credential === null || credential === void 0 ? void 0 : credential.settings) === null || _c === void 0 ? void 0 : _c.token);
            console.log('Status da sessão:', status);
            this.credentialService.update(credential.id, {
                settings: Object.assign(Object.assign({}, credential === null || credential === void 0 ? void 0 : credential.settings), { number: (0, whatsapp_number_utils_1.sanitizeWhatsAppNumber)((_d = status.data) === null || _d === void 0 ? void 0 : _d.jid) }),
            });
            yield this.websocketService.emitCustomEvent('all', null, 'whatsapp_credential_updated', {
                credentialId: credential.id,
                token: (_e = credential.settings) === null || _e === void 0 ? void 0 : _e.token,
                whatsappNumber: (0, whatsapp_number_utils_1.sanitizeWhatsAppNumber)((_f = status.data) === null || _f === void 0 ? void 0 : _f.jid),
                agentId: (_g = credential.agent) === null || _g === void 0 ? void 0 : _g.id,
                workspaceId: credential.workspaceId,
                timestamp: new Date().toISOString(),
            });
            this.logger.log(`Evento whatsapp_credential_updated emitido para credencial ${credential.id}`);
        });
    }
};
exports.InternalWebhookConnectedEventService = InternalWebhookConnectedEventService;
exports.InternalWebhookConnectedEventService = InternalWebhookConnectedEventService = InternalWebhookConnectedEventService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [__1.WuzapiSessionService,
        credential_service_1.CredentialService,
        websocket_service_1.WebSocketService])
], InternalWebhookConnectedEventService);
//# sourceMappingURL=internal-webhook-connected-event.service.js.map