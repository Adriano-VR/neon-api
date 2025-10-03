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
exports.McpServerController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const zod_1 = require("zod");
const mcp_server_service_1 = require("./mcp-server.service");
const create_mcp_server_1 = require("./dto/create-mcp-server");
const update_mcp_server_1 = require("./dto/update-mcp-server");
let McpServerController = class McpServerController {
    constructor(mcpServerService) {
        this.mcpServerService = mcpServerService;
    }
    handleZodError(error) {
        const errorMessage = error.errors.map((err) => err.message).join(', ');
        throw new common_1.BadRequestException(`Erro de validação: ${errorMessage}`);
    }
    create(body, req) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🚀 [McpServerController] Criando novo MCP Server');
                const validatedData = create_mcp_server_1.CreateMcpServerSchema.parse(body);
                const result = yield this.mcpServerService.create(validatedData, req.user.id);
                console.log('✅ [McpServerController] MCP Server criado com sucesso');
                return result;
            }
            catch (error) {
                console.error('❌ [McpServerController] Erro ao criar MCP Server:', error);
                if (error instanceof zod_1.ZodError) {
                    this.handleZodError(error);
                }
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 [McpServerController] Buscando MCP Servers');
            return this.mcpServerService.findAll(query);
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('📊 [McpServerController] Contando MCP Servers');
            return this.mcpServerService.count(query);
        });
    }
    findOne(params) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 [McpServerController] Buscando MCP Server por ID:', params.id);
            return this.mcpServerService.findOne(params.id);
        });
    }
    update(params, body) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔄 [McpServerController] Atualizando MCP Server:', params.id);
                const validatedData = update_mcp_server_1.UpdateMcpServerSchema.parse(body);
                const result = yield this.mcpServerService.update(params.id, validatedData);
                console.log('✅ [McpServerController] MCP Server atualizado com sucesso');
                return result;
            }
            catch (error) {
                console.error('❌ [McpServerController] Erro ao atualizar MCP Server:', error);
                if (error instanceof zod_1.ZodError) {
                    this.handleZodError(error);
                }
                throw error;
            }
        });
    }
    remove(params) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🗑️ [McpServerController] Deletando MCP Server:', params.id);
            yield this.mcpServerService.remove(params.id);
            console.log('✅ [McpServerController] MCP Server deletado com sucesso');
        });
    }
    testConnection(params) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔗 [McpServerController] Testando conexão do MCP Server:', params.id);
            const result = yield this.mcpServerService.testConnection(params.id);
            console.log('✅ [McpServerController] Teste de conexão concluído');
            return result;
        });
    }
    activate(params) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🟢 [McpServerController] Ativando MCP Server:', params.id);
            const result = yield this.mcpServerService.activate(params.id);
            console.log('✅ [McpServerController] MCP Server ativado com sucesso');
            return result;
        });
    }
    deactivate(params) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔴 [McpServerController] Desativando MCP Server:', params.id);
            const result = yield this.mcpServerService.deactivate(params.id);
            console.log('✅ [McpServerController] MCP Server desativado com sucesso');
            return result;
        });
    }
};
exports.McpServerController = McpServerController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], McpServerController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], McpServerController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('count'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], McpServerController.prototype, "count", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], McpServerController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], McpServerController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], McpServerController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)(':id/test-connection'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], McpServerController.prototype, "testConnection", null);
__decorate([
    (0, common_1.Post)(':id/activate'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], McpServerController.prototype, "activate", null);
__decorate([
    (0, common_1.Post)(':id/deactivate'),
    __param(0, (0, common_1.Param)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], McpServerController.prototype, "deactivate", null);
exports.McpServerController = McpServerController = __decorate([
    (0, common_1.Controller)('mcp-servers'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [mcp_server_service_1.McpServerService])
], McpServerController);
//# sourceMappingURL=mcp-server.controller.js.map