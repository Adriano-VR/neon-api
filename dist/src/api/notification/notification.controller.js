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
exports.NotificationController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const zod_1 = require("zod");
const notification_service_1 = require("./notification.service");
const create_notification_1 = require("./dto/create-notification");
const update_notification_1 = require("./dto/update-notification");
let NotificationController = class NotificationController {
    constructor(notificationService) {
        this.notificationService = notificationService;
    }
    handleZodError(error) {
        console.error('❌ NotificationController - Erro de validação Zod:', error.errors);
        throw new common_1.BadRequestException({
            message: 'Dados inválidos',
            errors: error.errors,
        });
    }
    findAll(query, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            try {
                console.log('🔔 NotificationController - Recebendo requisição para listar notificações');
                console.log('📋 NotificationController - Query recebida:', query);
                console.log('👤 NotificationController - Usuário:', (_a = req.user) === null || _a === void 0 ? void 0 : _a.id);
                if (!query.where) {
                    query.where = {};
                }
                if (!query.where.profileId) {
                    query.where.profileId = (_b = req.user) === null || _b === void 0 ? void 0 : _b.id;
                }
                const result = yield this.notificationService.findAll(query);
                console.log('✅ NotificationController - Notificações encontradas:', result.length);
                return result;
            }
            catch (error) {
                console.error('❌ NotificationController - Erro ao listar notificações:', error);
                if (error instanceof zod_1.ZodError) {
                    this.handleZodError(error);
                }
                throw new common_1.BadRequestException('Erro ao listar notificações');
            }
        });
    }
    count(query, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                console.log('🔔 NotificationController - Contando notificações');
                if (!query.where) {
                    query.where = {};
                }
                if (!query.where.profileId) {
                    query.where.profileId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
                }
                const count = yield this.notificationService.count(query);
                console.log('✅ NotificationController - Total de notificações:', count);
                return { count };
            }
            catch (error) {
                console.error('❌ NotificationController - Erro ao contar notificações:', error);
                throw new common_1.BadRequestException('Erro ao contar notificações');
            }
        });
    }
    findOne(params, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                console.log('🔔 NotificationController - Buscando notificação:', params.id);
                const result = yield this.notificationService.findOne(params.id, (_a = req.user) === null || _a === void 0 ? void 0 : _a.id);
                console.log('✅ NotificationController - Notificação encontrada');
                return result;
            }
            catch (error) {
                console.error('❌ NotificationController - Erro ao buscar notificação:', error);
                if (error.status === common_1.HttpStatus.NOT_FOUND) {
                    throw error;
                }
                throw new common_1.BadRequestException('Erro ao buscar notificação');
            }
        });
    }
    create(createNotificationDto, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                console.log('🔔 NotificationController - Criando nova notificação');
                console.log('📋 NotificationController - Dados recebidos:', createNotificationDto);
                const validatedData = create_notification_1.CreateNotificationSchema.parse(createNotificationDto);
                validatedData.profileId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
                const result = yield this.notificationService.create(validatedData);
                console.log('✅ NotificationController - Notificação criada com sucesso');
                return result;
            }
            catch (error) {
                console.error('❌ NotificationController - Erro ao criar notificação:', error);
                if (error instanceof zod_1.ZodError) {
                    this.handleZodError(error);
                }
                throw new common_1.BadRequestException('Erro ao criar notificação');
            }
        });
    }
    update(params, updateNotificationDto, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                console.log('🔔 NotificationController - Atualizando notificação:', params.id);
                const validatedData = update_notification_1.UpdateNotificationSchema.parse(updateNotificationDto);
                const result = yield this.notificationService.update(params.id, validatedData, (_a = req.user) === null || _a === void 0 ? void 0 : _a.id);
                console.log('✅ NotificationController - Notificação atualizada com sucesso');
                return result;
            }
            catch (error) {
                console.error('❌ NotificationController - Erro ao atualizar notificação:', error);
                if (error instanceof zod_1.ZodError) {
                    this.handleZodError(error);
                }
                if (error.status === common_1.HttpStatus.NOT_FOUND) {
                    throw error;
                }
                throw new common_1.BadRequestException('Erro ao atualizar notificação');
            }
        });
    }
    markAsRead(params, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                console.log('🔔 NotificationController - Marcando notificação como lida:', params.id);
                const result = yield this.notificationService.markAsRead(params.id, (_a = req.user) === null || _a === void 0 ? void 0 : _a.id);
                console.log('✅ NotificationController - Notificação marcada como lida');
                return result;
            }
            catch (error) {
                console.error('❌ NotificationController - Erro ao marcar notificação como lida:', error);
                if (error.status === common_1.HttpStatus.NOT_FOUND) {
                    throw error;
                }
                throw new common_1.BadRequestException('Erro ao marcar notificação como lida');
            }
        });
    }
    markAllAsRead(req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                console.log('🔔 NotificationController - Marcando todas as notificações como lidas');
                const result = yield this.notificationService.markAllAsRead((_a = req.user) === null || _a === void 0 ? void 0 : _a.id);
                console.log('✅ NotificationController - Todas as notificações marcadas como lidas');
                return result;
            }
            catch (error) {
                console.error('❌ NotificationController - Erro ao marcar todas as notificações como lidas:', error);
                throw new common_1.BadRequestException('Erro ao marcar todas as notificações como lidas');
            }
        });
    }
    remove(params, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                console.log('🔔 NotificationController - Deletando notificação:', params.id);
                yield this.notificationService.remove(params.id, (_a = req.user) === null || _a === void 0 ? void 0 : _a.id);
                console.log('✅ NotificationController - Notificação deletada com sucesso');
            }
            catch (error) {
                console.error('❌ NotificationController - Erro ao deletar notificação:', error);
                if (error.status === common_1.HttpStatus.NOT_FOUND) {
                    throw error;
                }
                throw new common_1.BadRequestException('Erro ao deletar notificação');
            }
        });
    }
};
exports.NotificationController = NotificationController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('count'),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "count", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "update", null);
__decorate([
    (0, common_1.Patch)(':id/read'),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "markAsRead", null);
__decorate([
    (0, common_1.Patch)('read-all'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "markAllAsRead", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], NotificationController.prototype, "remove", null);
exports.NotificationController = NotificationController = __decorate([
    (0, common_1.Controller)('notifications'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [notification_service_1.NotificationService])
], NotificationController);
//# sourceMappingURL=notification.controller.js.map