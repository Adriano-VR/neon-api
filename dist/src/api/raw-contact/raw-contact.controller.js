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
var RawContactController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RawContactController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const create_raw_contact_1 = require("./dto/create-raw-contact");
const params_raw_contact_1 = require("./dto/params-raw-contact");
const update_raw_contact_1 = require("./dto/update-raw-contact");
const raw_contact_service_1 = require("./raw-contact.service");
let RawContactController = RawContactController_1 = class RawContactController {
    constructor(rawContactService) {
        this.rawContactService = rawContactService;
        this.logger = new common_1.Logger(RawContactController_1.name);
    }
    handleValidationError(error) {
        if (error.name === 'ZodError') {
            const message = error.errors.map((err) => err.message).join(', ');
            throw new common_1.HttpException({
                statusCode: common_1.HttpStatus.BAD_REQUEST,
                message: 'Dados inválidos',
                errors: error.errors,
            }, common_1.HttpStatus.BAD_REQUEST);
        }
        throw error;
    }
    create(body, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                const currentUserId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.sub;
                const createRawContactDto = create_raw_contact_1.CreateRawContactSchema.parse(body);
                const rawContact = yield this.rawContactService.create(createRawContactDto, currentUserId);
                return {
                    statusCode: common_1.HttpStatus.CREATED,
                    message: 'Raw contact criado com sucesso',
                    data: rawContact,
                };
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const result = yield this.rawContactService.findAll(query);
                return result;
            }
            catch (error) {
                this.logger.error(`Error finding raw contacts: ${error.message}`, error.stack);
                throw new common_1.HttpException('Erro interno do servidor', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
            }
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const count = yield this.rawContactService.count(query);
                return {
                    statusCode: common_1.HttpStatus.OK,
                    message: 'Contagem realizada com sucesso',
                    data: { count },
                };
            }
            catch (error) {
                this.logger.error(`Error counting raw contacts: ${error.message}`, error.stack);
                throw new common_1.HttpException('Erro interno do servidor', common_1.HttpStatus.INTERNAL_SERVER_ERROR);
            }
        });
    }
    findOne(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const rawContactIdDto = params_raw_contact_1.RawContactIdSchema.parse(params);
                const rawContact = yield this.rawContactService.findOne(rawContactIdDto.id);
                return {
                    statusCode: common_1.HttpStatus.OK,
                    message: 'Raw contact encontrado com sucesso',
                    data: rawContact,
                };
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    findByEmail(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const rawContactEmailDto = params_raw_contact_1.RawContactEmailSchema.parse(params);
                const rawContact = yield this.rawContactService.findByEmail(rawContactEmailDto.email);
                return {
                    statusCode: common_1.HttpStatus.OK,
                    message: 'Raw contact encontrado com sucesso',
                    data: rawContact,
                };
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    update(params, body) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const rawContactIdDto = params_raw_contact_1.RawContactIdSchema.parse(params);
                const updateRawContactDto = update_raw_contact_1.UpdateRawContactSchema.parse(body);
                const rawContact = yield this.rawContactService.update(rawContactIdDto.id, updateRawContactDto);
                return {
                    statusCode: common_1.HttpStatus.OK,
                    message: 'Raw contact atualizado com sucesso',
                    data: rawContact,
                };
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    remove(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const rawContactIdDto = params_raw_contact_1.RawContactIdSchema.parse(params);
                const rawContact = yield this.rawContactService.remove(rawContactIdDto.id);
                return {
                    statusCode: common_1.HttpStatus.OK,
                    message: 'Raw contact removido com sucesso',
                    data: rawContact,
                };
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
    hardDelete(params) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const rawContactIdDto = params_raw_contact_1.RawContactIdSchema.parse(params);
                const rawContact = yield this.rawContactService.hardDelete(rawContactIdDto.id);
                return {
                    statusCode: common_1.HttpStatus.OK,
                    message: 'Raw contact removido permanentemente com sucesso',
                    data: rawContact,
                };
            }
            catch (error) {
                this.handleValidationError(error);
            }
        });
    }
};
exports.RawContactController = RawContactController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Criar um novo raw contact' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Raw contact criado com sucesso' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Dados inválidos' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Não autorizado' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], RawContactController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Listar todos os raw contacts' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lista de raw contacts retornada com sucesso',
    }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Não autorizado' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RawContactController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('count'),
    (0, swagger_1.ApiOperation)({ summary: 'Contar raw contacts' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Contagem retornada com sucesso' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Não autorizado' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RawContactController.prototype, "count", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Buscar raw contact por ID' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Raw contact encontrado com sucesso',
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Raw contact não encontrado' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Não autorizado' }),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RawContactController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)('email/:email'),
    (0, swagger_1.ApiOperation)({ summary: 'Buscar raw contact por email' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Raw contact encontrado com sucesso',
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Raw contact não encontrado' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Não autorizado' }),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RawContactController.prototype, "findByEmail", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Atualizar raw contact' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Raw contact atualizado com sucesso',
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Raw contact não encontrado' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Dados inválidos' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Não autorizado' }),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], RawContactController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Remover raw contact (soft delete)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Raw contact removido com sucesso' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Raw contact não encontrado' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Não autorizado' }),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RawContactController.prototype, "remove", null);
__decorate([
    (0, common_1.Delete)(':id/hard'),
    (0, swagger_1.ApiOperation)({
        summary: 'Remover raw contact permanentemente (hard delete)',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Raw contact removido permanentemente com sucesso',
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Raw contact não encontrado' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Não autorizado' }),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RawContactController.prototype, "hardDelete", null);
exports.RawContactController = RawContactController = RawContactController_1 = __decorate([
    (0, swagger_1.ApiTags)('Raw Contacts'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('raw-contacts'),
    __metadata("design:paramtypes", [raw_contact_service_1.RawContactService])
], RawContactController);
//# sourceMappingURL=raw-contact.controller.js.map