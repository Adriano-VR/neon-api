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
exports.ChatController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const chat_service_1 = require("./chat.service");
const create_chat_message_dto_1 = require("./dto/create-chat-message.dto");
const create_thread_dto_1 = require("./dto/create-thread.dto");
let ChatController = class ChatController {
    constructor(chatService) {
        this.chatService = chatService;
    }
    createThread(createThreadDto, req) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { agentId, title } = createThreadDto;
                const currentUser = req.user;
                console.log('🚀 Criando nova thread:', {
                    agentId,
                    title,
                    currentUser: currentUser,
                    userId: currentUser === null || currentUser === void 0 ? void 0 : currentUser.id,
                });
                const thread = yield this.chatService.createThread(agentId, currentUser.id, title);
                return {
                    success: true,
                    data: thread,
                };
            }
            catch (error) {
                console.error('❌ Erro ao criar thread:', error);
                throw new common_1.BadRequestException(error.message);
            }
        });
    }
    getThreads(agentId, userId, req) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const currentUser = req.user;
                console.log('📋 Buscando threads:', {
                    agentId,
                    userId: currentUser.id,
                });
                const threads = yield this.chatService.getThreads(agentId, currentUser.id);
                return {
                    success: true,
                    data: threads,
                };
            }
            catch (error) {
                console.error('❌ Erro ao buscar threads:', error);
                throw new common_1.BadRequestException(error.message);
            }
        });
    }
    getThreadById(threadId, req) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const currentUser = req.user;
                console.log('🔍 Buscando thread por ID:', {
                    threadId,
                    userId: currentUser.id,
                });
                const thread = yield this.chatService.getThreadById(threadId, currentUser.id);
                return {
                    success: true,
                    data: thread,
                };
            }
            catch (error) {
                console.error('❌ Erro ao buscar thread por ID:', error);
                throw new common_1.BadRequestException(error.message);
            }
        });
    }
    getThreadDialogs(threadId, req) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const currentUser = req.user;
                console.log('📚 Buscando dialogs da thread:', {
                    threadId,
                    userId: currentUser.id,
                });
                const dialogs = yield this.chatService.getThreadDialogs(threadId, currentUser.id);
                return {
                    success: true,
                    data: dialogs,
                };
            }
            catch (error) {
                console.error('❌ Erro ao buscar dialogs da thread:', error);
                throw new common_1.BadRequestException(error.message);
            }
        });
    }
    streamChat(createChatMessageDto, req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { message, agentId, threadId } = createChatMessageDto;
                const currentUser = req.user;
                console.log(createChatMessageDto, "createChatMessageDto init");
                if (threadId &&
                    (threadId === '' || threadId === 'undefined' || threadId === 'null')) {
                    console.log('⚠️ threadId inválido detectado, removendo:', threadId);
                    createChatMessageDto.threadId = undefined;
                }
                if (createChatMessageDto.threadId) {
                    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
                    if (!uuidRegex.test(createChatMessageDto.threadId)) {
                        console.log('⚠️ threadId não é um UUID válido:', createChatMessageDto.threadId);
                        createChatMessageDto.threadId = undefined;
                    }
                    else {
                        console.log('✅ threadId é um UUID válido:', createChatMessageDto.threadId);
                    }
                }
                else {
                    console.log('ℹ️ threadId não fornecido, será criada nova thread');
                }
                console.log('🚀 Iniciando chat stream:', {
                    agentId,
                    userId: currentUser.id,
                    threadId: createChatMessageDto.threadId,
                    message: message.substring(0, 50) + '...',
                    fullBody: createChatMessageDto,
                });
                const authenticatedUserId = currentUser.id;
                yield this.chatService.streamChatResponse(message, agentId, authenticatedUserId, res, createChatMessageDto.threadId);
            }
            catch (error) {
                console.error('❌ Erro no stream do chat:', error);
                throw error;
            }
        });
    }
    getChatHistory(agentId, req, threadId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const currentUser = req.user;
                const history = yield this.chatService.getChatHistory(agentId, currentUser.id, threadId);
                return {
                    success: true,
                    data: history,
                };
            }
            catch (error) {
                throw new common_1.BadRequestException(error.message);
            }
        });
    }
    clearChatHistory(agentId, req) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const currentUser = req.user;
                yield this.chatService.clearChatHistory(agentId, currentUser.id);
                return {
                    success: true,
                    message: 'Histórico limpo com sucesso',
                };
            }
            catch (error) {
                throw new common_1.BadRequestException(error.message);
            }
        });
    }
};
exports.ChatController = ChatController;
__decorate([
    (0, common_1.Post)('threads'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_thread_dto_1.CreateThreadDto, Object]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "createThread", null);
__decorate([
    (0, common_1.Get)('threads'),
    __param(0, (0, common_1.Query)('agentId')),
    __param(1, (0, common_1.Query)('userId')),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "getThreads", null);
__decorate([
    (0, common_1.Get)('threads/:threadId'),
    __param(0, (0, common_1.Param)('threadId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "getThreadById", null);
__decorate([
    (0, common_1.Get)('threads/:threadId/dialogs'),
    __param(0, (0, common_1.Param)('threadId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "getThreadDialogs", null);
__decorate([
    (0, common_1.Post)('stream'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_chat_message_dto_1.CreateChatMessageDto, Object, Object]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "streamChat", null);
__decorate([
    (0, common_1.Get)('history/:agentId'),
    __param(0, (0, common_1.Param)('agentId')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Query)('threadId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "getChatHistory", null);
__decorate([
    (0, common_1.Delete)('history/:agentId'),
    __param(0, (0, common_1.Param)('agentId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "clearChatHistory", null);
exports.ChatController = ChatController = __decorate([
    (0, common_1.Controller)('chat'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [chat_service_1.ChatService])
], ChatController);
//# sourceMappingURL=chat.controller.js.map