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
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebhookService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("axios");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
const prisma_service_1 = require("../../prisma/prisma.service");
let WebhookService = class WebhookService {
    constructor(prisma, agentRepository) {
        this.prisma = prisma;
        this.agentRepository = agentRepository;
    }
    handleWebhook(body) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!body.sender.app || !body.destination.app) {
                throw new common_1.BadRequestException('Origin and destination is required');
            }
            const senderApp = body.sender.app;
            const destinationApp = body.destination.app;
            console.log({ senderApp, destinationApp });
            let response = null;
            switch (senderApp) {
                case 'WHATSAPP_WEB':
                    response = this.handleWhatsappWebWebhook(body);
                    break;
                case 'WEB_CHAT':
                    response = yield this.handleWebChatWebhook(body);
                    break;
                case 'WHATSAPP_API':
                    response = this.handleWhatsappApiWebhook(body);
                    break;
                default:
                    throw new common_1.BadRequestException(`App ${senderApp} not implemented`);
            }
            return response;
        });
    }
    handleWhatsappApiWebhook(body) {
        return body;
    }
    handleWebChatWebhook(body) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
            const senderApp = body.sender.app;
            const destinationApp = body.destination.app;
            const identifier = body.destination.identifier;
            if (senderApp == 'WEB_CHAT' && destinationApp == 'AGENT') {
                try {
                    const agent = yield this.agentRepository.findBySlug(identifier);
                    const a = {
                        id: agent.id,
                        slug: 'default',
                        name: agent.name,
                        instructions: agent.instructions,
                        currentModelId: agent.currentModelId,
                        workspaceId: agent.workspaceId,
                        provider: ((_c = (_b = (_a = agent === null || agent === void 0 ? void 0 : agent.currentModel) === null || _a === void 0 ? void 0 : _a.app) === null || _b === void 0 ? void 0 : _b.slug) === null || _c === void 0 ? void 0 : _c.replace('-app', '').replace('-', '')) || 'zai',
                        model: ((_e = (_d = agent === null || agent === void 0 ? void 0 : agent.currentModel) === null || _d === void 0 ? void 0 : _d.slug) === null || _e === void 0 ? void 0 : _e.includes('glm-4-5'))
                            ? 'glm-4.5'
                            : ((_f = agent === null || agent === void 0 ? void 0 : agent.currentModel) === null || _f === void 0 ? void 0 : _f.slug) || 'glm-4.5',
                        api_key: (_j = (_h = (_g = agent === null || agent === void 0 ? void 0 : agent.currentModel) === null || _g === void 0 ? void 0 : _g.app) === null || _h === void 0 ? void 0 : _h.settings) === null || _j === void 0 ? void 0 : _j.apiKey,
                        base_url: ((_l = (_k = agent === null || agent === void 0 ? void 0 : agent.currentModel) === null || _k === void 0 ? void 0 : _k.app) === null || _l === void 0 ? void 0 : _l.slug) === 'zai'
                            ? 'https://api.z.ai/api/paas/v4'
                            : undefined,
                    };
                    if (!agent) {
                        throw new common_1.NotFoundException('Agent not found');
                    }
                    return this.runAgent(body, a);
                }
                catch (error) {
                    throw new common_1.NotFoundException('Agent not found');
                }
            }
            return body;
        });
    }
    handleWhatsappWebWebhook(body) {
        return body;
    }
    runAgent(body, agent) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                const data = Object.assign(Object.assign({}, body), { agent: agent });
                console.log('Corpo para o agente', data);
                const res = yield axios_1.default.post('http://localhost:8002/api/v1/credential/whatsapp/webhook', data, {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });
                console.log({ res: res.data }, 'res.data.assistant');
                return res.data;
            }
            catch (error) {
                if (axios_1.default.isAxiosError(error)) {
                    throw new common_1.BadRequestException((_a = error.response) === null || _a === void 0 ? void 0 : _a.data.message);
                }
                throw new common_1.BadRequestException(error.message);
            }
            return body;
        });
    }
};
exports.WebhookService = WebhookService;
exports.WebhookService = WebhookService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        generic_repositorie_methods_1.GenericRepositoryMethod])
], WebhookService);
//# sourceMappingURL=webhook.service.js.map