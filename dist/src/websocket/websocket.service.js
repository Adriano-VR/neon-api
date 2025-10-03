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
var WebSocketService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebSocketService = void 0;
const common_1 = require("@nestjs/common");
const events_gateway_1 = require("./events.gateway");
let WebSocketService = WebSocketService_1 = class WebSocketService {
    constructor(eventsGateway) {
        this.eventsGateway = eventsGateway;
        this.logger = new common_1.Logger(WebSocketService_1.name);
    }
    notifyClient(clientId, type, data) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const success = this.eventsGateway.emitToClient(clientId, 'notification', {
                    type,
                    data,
                    timestamp: new Date().toISOString(),
                });
                if (success) {
                    this.logger.log(`Notificação enviada para cliente ${clientId}: ${type}`);
                }
                else {
                    this.logger.warn(`Falha ao enviar notificação para cliente ${clientId}: ${type}`);
                }
                return success;
            }
            catch (error) {
                this.logger.error(`Erro ao notificar cliente ${clientId}:`, error);
                return false;
            }
        });
    }
    notifyAll(type, data) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.eventsGateway.broadcastToAll('notification', {
                    type,
                    data,
                    timestamp: new Date().toISOString(),
                });
                this.logger.log(`Notificação broadcast enviada: ${type}`);
            }
            catch (error) {
                this.logger.error(`Erro ao fazer broadcast da notificação:`, error);
            }
        });
    }
    notifyRoom(room, type, data) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.eventsGateway.emitToRoom(room, 'notification', {
                    type,
                    data,
                    timestamp: new Date().toISOString(),
                });
                this.logger.log(`Notificação enviada para sala ${room}: ${type}`);
            }
            catch (error) {
                this.logger.error(`Erro ao notificar sala ${room}:`, error);
            }
        });
    }
    emitChatUpdate(room, message) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.eventsGateway.emitToRoom(room, 'chat_update', {
                    message,
                    timestamp: new Date().toISOString(),
                });
                this.logger.log(`Atualização de chat enviada para sala ${room}`);
            }
            catch (error) {
                this.logger.error(`Erro ao emitir atualização de chat:`, error);
            }
        });
    }
    emitAgentStatusUpdate(agentId, status, data) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.eventsGateway.broadcastToAll('agent_status_update', {
                    agentId,
                    status,
                    data,
                    timestamp: new Date().toISOString(),
                });
                this.logger.log(`Status do agente ${agentId} atualizado: ${status}`);
            }
            catch (error) {
                this.logger.error(`Erro ao atualizar status do agente:`, error);
            }
        });
    }
    emitTaskUpdate(taskId, status, data) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.eventsGateway.broadcastToAll('task_update', {
                    taskId,
                    status,
                    data,
                    timestamp: new Date().toISOString(),
                });
                this.logger.log(`Task ${taskId} atualizada: ${status}`);
            }
            catch (error) {
                this.logger.error(`Erro ao atualizar task:`, error);
            }
        });
    }
    emitThreadUpdate(threadId, type, data) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const roomName = `thread_${threadId}`;
                const eventData = {
                    threadId,
                    type,
                    data,
                    timestamp: new Date().toISOString(),
                };
                console.log(`📡 [WebSocketService] Emitindo evento para sala: ${roomName}`);
                console.log(`📡 [WebSocketService] Dados do evento:`, JSON.stringify(eventData, null, 2));
                yield this.eventsGateway.emitToRoom(roomName, 'thread_update', eventData);
                this.logger.log(`Thread ${threadId} atualizada: ${type}`);
            }
            catch (error) {
                this.logger.error(`Erro ao atualizar thread:`, error);
            }
        });
    }
    getConnectionStats() {
        return this.eventsGateway.getConnectionStats();
    }
    emitCustomEvent(target, targetId, event, data) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                switch (target) {
                    case 'all':
                        this.eventsGateway.broadcastToAll(event, data);
                        break;
                    case 'client':
                        if (!targetId)
                            return false;
                        return this.eventsGateway.emitToClient(targetId, event, data);
                    case 'room':
                        if (!targetId)
                            return false;
                        this.eventsGateway.emitToRoom(targetId, event, data);
                        break;
                    default:
                        return false;
                }
                this.logger.log(`Evento customizado ${event} enviado para ${target}: ${targetId || 'todos'}`);
                return true;
            }
            catch (error) {
                this.logger.error(`Erro ao emitir evento customizado:`, error);
                return false;
            }
        });
    }
};
exports.WebSocketService = WebSocketService;
exports.WebSocketService = WebSocketService = WebSocketService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [events_gateway_1.EventsGateway])
], WebSocketService);
//# sourceMappingURL=websocket.service.js.map