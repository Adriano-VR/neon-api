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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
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
exports.WidgetChatController = void 0;
const common_1 = require("@nestjs/common");
const widget_chat_service_1 = require("./widget-chat.service");
let WidgetChatController = class WidgetChatController {
    constructor(widgetChatService) {
        this.widgetChatService = widgetChatService;
    }
    streamChat(body, req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                console.log('🎨 WidgetChatController - Iniciando chat do widget:', {
                    agentId: body.agentId,
                    userId: body.userId,
                    messageLength: (_a = body.message) === null || _a === void 0 ? void 0 : _a.length,
                    threadId: body.threadId,
                    isWidget: body.isWidget,
                    bodyKeys: Object.keys(body),
                });
                if (!body.message || !body.agentId || !body.userId) {
                    throw new common_1.BadRequestException('Mensagem, agentId e userId são obrigatórios');
                }
                res.setHeader('Content-Type', 'text/plain; charset=utf-8');
                res.setHeader('Cache-Control', 'no-cache');
                res.setHeader('Connection', 'keep-alive');
                res.setHeader('Access-Control-Allow-Origin', '*');
                res.setHeader('Access-Control-Allow-Headers', 'Cache-Control');
                yield this.widgetChatService.processWidgetChat(body, req, res);
            }
            catch (error) {
                console.error('❌ WidgetChatController - Erro no chat do widget:', error);
                const errorMessage = {
                    type: 'ERROR',
                    error: error.message || 'Erro interno do servidor',
                };
                res.write(`data: ${JSON.stringify(errorMessage)}\n\n`);
                res.end();
            }
        });
    }
};
exports.WidgetChatController = WidgetChatController;
__decorate([
    (0, common_1.Post)('stream'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Header)('Access-Control-Allow-Origin', '*'),
    (0, common_1.Header)('Access-Control-Allow-Methods', 'POST, OPTIONS'),
    (0, common_1.Header)('Access-Control-Allow-Headers', 'Content-Type'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], WidgetChatController.prototype, "streamChat", null);
exports.WidgetChatController = WidgetChatController = __decorate([
    (0, common_1.Controller)('widget/chat'),
    __metadata("design:paramtypes", [widget_chat_service_1.WidgetChatService])
], WidgetChatController);
//# sourceMappingURL=widget-chat.controller.js.map