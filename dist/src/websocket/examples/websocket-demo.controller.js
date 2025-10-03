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
var WebSocketDemoController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebSocketDemoController = void 0;
const common_1 = require("@nestjs/common");
const websocket_service_1 = require("../websocket.service");
let WebSocketDemoController = WebSocketDemoController_1 = class WebSocketDemoController {
    constructor(webSocketService) {
        this.webSocketService = webSocketService;
        this.logger = new common_1.Logger(WebSocketDemoController_1.name);
    }
    notifyClient(body) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const success = yield this.webSocketService.notifyClient(body.clientId, 'system_notification', body.notification);
                return {
                    success,
                    message: success
                        ? 'Notificação enviada com sucesso'
                        : 'Cliente não encontrado ou erro ao enviar'
                };
            }
            catch (error) {
                this.logger.error('Erro ao notificar cliente:', error);
                return {
                    success: false,
                    message: 'Erro interno ao enviar notificação'
                };
            }
        });
    }
    testRoom(room, body) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.webSocketService.emitThreadUpdate(room, 'test_message', {
                    message: body.message,
                    timestamp: new Date().toISOString(),
                });
                return {
                    success: true,
                    message: `Evento de teste enviado para sala ${room}`,
                    room,
                    data: body
                };
            }
            catch (error) {
                this.logger.error('Erro ao testar sala:', error);
                return {
                    success: false,
                    message: 'Erro interno ao testar sala',
                    error: error.message
                };
            }
        });
    }
    notifyAll(notification) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.webSocketService.notifyAll('system_announcement', notification);
                return {
                    success: true,
                    message: 'Notificação enviada para todos os clientes conectados'
                };
            }
            catch (error) {
                this.logger.error('Erro ao fazer broadcast:', error);
                return {
                    success: false,
                    message: 'Erro interno ao fazer broadcast'
                };
            }
        });
    }
    notifyRoom(body) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.webSocketService.notifyRoom(body.room, 'room_notification', body.notification);
                return {
                    success: true,
                    message: `Notificação enviada para sala ${body.room}`
                };
            }
            catch (error) {
                this.logger.error('Erro ao notificar sala:', error);
                return {
                    success: false,
                    message: 'Erro interno ao notificar sala'
                };
            }
        });
    }
    simulateChatUpdate(body) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.webSocketService.emitChatUpdate(body.room, body.message);
                return {
                    success: true,
                    message: `Atualização de chat enviada para sala ${body.room}`
                };
            }
            catch (error) {
                this.logger.error('Erro ao simular atualização de chat:', error);
                return {
                    success: false,
                    message: 'Erro interno ao simular atualização de chat'
                };
            }
        });
    }
    updateAgentStatus(agentId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.webSocketService.emitAgentStatusUpdate(agentId, body.status, body.data);
                return {
                    success: true,
                    message: `Status do agente ${agentId} atualizado para ${body.status}`
                };
            }
            catch (error) {
                this.logger.error('Erro ao atualizar status do agente:', error);
                return {
                    success: false,
                    message: 'Erro interno ao atualizar status do agente'
                };
            }
        });
    }
    updateTask(taskId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.webSocketService.emitTaskUpdate(taskId, body.status, body.data);
                return {
                    success: true,
                    message: `Task ${taskId} atualizada para status ${body.status}`
                };
            }
            catch (error) {
                this.logger.error('Erro ao atualizar task:', error);
                return {
                    success: false,
                    message: 'Erro interno ao atualizar task'
                };
            }
        });
    }
    updateThread(threadId, body) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.webSocketService.emitThreadUpdate(threadId, body.type, body.data);
                return {
                    success: true,
                    message: `Thread ${threadId} atualizada - tipo: ${body.type}`
                };
            }
            catch (error) {
                this.logger.error('Erro ao atualizar thread:', error);
                return {
                    success: false,
                    message: 'Erro interno ao atualizar thread'
                };
            }
        });
    }
    emitCustomEvent(payload) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const success = yield this.webSocketService.emitCustomEvent(payload.target, payload.targetId || null, payload.event, payload.data);
                return {
                    success,
                    message: success
                        ? 'Evento customizado enviado com sucesso'
                        : 'Erro ao enviar evento customizado'
                };
            }
            catch (error) {
                this.logger.error('Erro ao emitir evento customizado:', error);
                return {
                    success: false,
                    message: 'Erro interno ao emitir evento customizado'
                };
            }
        });
    }
    getStats() {
        try {
            const stats = this.webSocketService.getConnectionStats();
            return {
                success: true,
                data: stats
            };
        }
        catch (error) {
            this.logger.error('Erro ao obter estatísticas:', error);
            return {
                success: false,
                message: 'Erro interno ao obter estatísticas'
            };
        }
    }
};
exports.WebSocketDemoController = WebSocketDemoController;
__decorate([
    (0, common_1.Post)('notify-client'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WebSocketDemoController.prototype, "notifyClient", null);
__decorate([
    (0, common_1.Post)('test-room/:room'),
    __param(0, (0, common_1.Param)('room')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WebSocketDemoController.prototype, "testRoom", null);
__decorate([
    (0, common_1.Post)('notify-all'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WebSocketDemoController.prototype, "notifyAll", null);
__decorate([
    (0, common_1.Post)('notify-room'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WebSocketDemoController.prototype, "notifyRoom", null);
__decorate([
    (0, common_1.Post)('chat-update'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WebSocketDemoController.prototype, "simulateChatUpdate", null);
__decorate([
    (0, common_1.Post)('agent-status/:agentId'),
    __param(0, (0, common_1.Param)('agentId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WebSocketDemoController.prototype, "updateAgentStatus", null);
__decorate([
    (0, common_1.Post)('task-update/:taskId'),
    __param(0, (0, common_1.Param)('taskId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WebSocketDemoController.prototype, "updateTask", null);
__decorate([
    (0, common_1.Post)('thread-update/:threadId'),
    __param(0, (0, common_1.Param)('threadId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WebSocketDemoController.prototype, "updateThread", null);
__decorate([
    (0, common_1.Post)('custom-event'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WebSocketDemoController.prototype, "emitCustomEvent", null);
__decorate([
    (0, common_1.Get)('stats'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WebSocketDemoController.prototype, "getStats", null);
exports.WebSocketDemoController = WebSocketDemoController = WebSocketDemoController_1 = __decorate([
    (0, common_1.Controller)('websocket-demo'),
    __metadata("design:paramtypes", [websocket_service_1.WebSocketService])
], WebSocketDemoController);
//# sourceMappingURL=websocket-demo.controller.js.map