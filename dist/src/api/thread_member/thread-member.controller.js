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
exports.ThreadMemberController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const zod_1 = require("zod");
const create_thread_member_1 = require("./dto/create-thread-member");
const params_thread_member_1 = require("./dto/params-thread-member");
const update_thread_member_1 = require("./dto/update-thread-member");
const thread_member_service_1 = require("./thread-member.service");
let ThreadMemberController = class ThreadMemberController {
    constructor(threadMemberService) {
        this.threadMemberService = threadMemberService;
    }
    handleValidationError(error) {
        if (error instanceof zod_1.ZodError) {
            throw new common_1.BadRequestException({
                message: 'Dados de entrada inválidos',
                errors: error.errors.map((err) => ({
                    field: err.path.join('.'),
                    message: err.message,
                })),
            });
        }
        throw error;
    }
    create(body, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                console.log('🚀 ThreadMemberController - Recebendo requisição para criar thread member');
                console.log('📋 ThreadMemberController - Body recebido:', body);
                console.log('👤 ThreadMemberController - Request user:', req === null || req === void 0 ? void 0 : req.user);
                const validatedData = create_thread_member_1.CreateThreadMemberSchema.parse(body);
                console.log('✅ ThreadMemberController - Dados validados:', validatedData);
                const userId = (_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a.sub;
                console.log('👤 ThreadMemberController - User ID extraído:', userId);
                console.log('🚀 ThreadMemberController - Chamando service para criar thread member');
                const result = yield this.threadMemberService.create(validatedData, userId);
                console.log('✅ ThreadMemberController - Thread member criado com sucesso:', result.id);
                return result;
            }
            catch (error) {
                console.error('❌ ThreadMemberController - Erro ao criar thread member:', error);
                if (error instanceof zod_1.ZodError) {
                    throw new common_1.BadRequestException({
                        message: 'Dados de entrada inválidos',
                        errors: error.errors.map((err) => ({
                            field: err.path.join('.'),
                            message: err.message,
                        })),
                    });
                }
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.threadMemberService.findAll(query);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            return { count: yield this.threadMemberService.count(query) };
        });
    }
    findByThread(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_thread_member_1.ThreadMemberThreadIdSchema.parse(params);
                return this.threadMemberService.findByThread(validatedParams.threadId);
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    findByEntity(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_thread_member_1.ThreadMemberEntitySchema.parse(params);
                return this.threadMemberService.findByEntity(validatedParams.entity, validatedParams.entityId);
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    findOne(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_thread_member_1.ThreadMemberIdSchema.parse(params);
                return this.threadMemberService.findOne(validatedParams.id);
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    update(params, body) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_thread_member_1.ThreadMemberIdSchema.parse(params);
                const validatedData = update_thread_member_1.UpdateThreadMemberSchema.parse(body);
                return this.threadMemberService.update(validatedParams.id, validatedData);
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    remove(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_thread_member_1.ThreadMemberIdSchema.parse(params);
                yield this.threadMemberService.remove(validatedParams.id);
                return { message: 'Thread member removido com sucesso' };
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    hardDelete(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validatedParams = params_thread_member_1.ThreadMemberIdSchema.parse(params);
                yield this.threadMemberService.hardDelete(validatedParams.id);
                return { message: 'Thread member removido permanentemente' };
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
};
exports.ThreadMemberController = ThreadMemberController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ThreadMemberController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ThreadMemberController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('count'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ThreadMemberController.prototype, "count", null);
__decorate([
    (0, common_1.Get)('thread/:threadId'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ThreadMemberController.prototype, "findByThread", null);
__decorate([
    (0, common_1.Get)('entity/:entity/:entityId'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ThreadMemberController.prototype, "findByEntity", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ThreadMemberController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ThreadMemberController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ThreadMemberController.prototype, "remove", null);
__decorate([
    (0, common_1.Delete)(':id/hard'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ThreadMemberController.prototype, "hardDelete", null);
exports.ThreadMemberController = ThreadMemberController = __decorate([
    (0, common_1.Controller)('thread-members'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [thread_member_service_1.ThreadMemberService])
], ThreadMemberController);
//# sourceMappingURL=thread-member.controller.js.map