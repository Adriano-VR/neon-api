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
exports.TaskController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../../auth/jwt.auth.guard");
const task_service_1 = require("./task.service");
const task_worker_service_1 = require("./task-worker.service");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const prisma_service_1 = require("../../prisma/prisma.service");
let TaskController = class TaskController {
    constructor(taskService, taskWorkerService, queryParserService, prisma) {
        this.taskService = taskService;
        this.taskWorkerService = taskWorkerService;
        this.queryParserService = queryParserService;
        this.prisma = prisma;
    }
    findAll(query, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            try {
                console.log('🔍 TaskController - Buscando todas as tasks');
                console.log('🔍 TaskController - Query recebida:', JSON.stringify(query, null, 2));
                const userId = (_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a.sub;
                if (!userId) {
                    throw new common_1.BadRequestException('User ID não encontrado');
                }
                const parsedQuery = this.queryParserService.parseQuery(query);
                console.log('🔍 TaskController - Query processada:', JSON.stringify(parsedQuery, null, 2));
                let workspaceId = (_b = parsedQuery.where) === null || _b === void 0 ? void 0 : _b.workspaceId;
                console.log('🔍 TaskController - WorkspaceId da query:', workspaceId);
                if (!workspaceId) {
                    console.log('🔍 TaskController - WorkspaceId não fornecido, buscando do perfil...');
                    const profile = yield this.prisma.profile.findUnique({
                        where: { id: userId },
                        select: { workspaceSelectedId: true },
                    });
                    if (!(profile === null || profile === void 0 ? void 0 : profile.workspaceSelectedId)) {
                        throw new common_1.BadRequestException('Usuário não possui workspace selecionado');
                    }
                    workspaceId = profile.workspaceSelectedId;
                    console.log('🔍 TaskController - WorkspaceId do perfil:', workspaceId);
                }
                else {
                    console.log('🔍 TaskController - Usando workspaceId da query:', workspaceId);
                }
                parsedQuery.where = Object.assign(Object.assign({}, parsedQuery.where), { workspaceId });
                console.log('🔍 TaskController - Query final:', JSON.stringify(parsedQuery, null, 2));
                return yield this.taskService.findAll(parsedQuery);
            }
            catch (error) {
                console.error('❌ TaskController - Erro ao buscar tasks:', error);
                throw error;
            }
        });
    }
    testSearch(query) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔍 TaskController - Teste de busca sem autenticação');
                console.log('🔍 TaskController - Query recebida:', JSON.stringify(query, null, 2));
                const parsedQuery = this.queryParserService.parseQuery(query);
                console.log('🔍 TaskController - Query processada:', JSON.stringify(parsedQuery, null, 2));
                const testWorkspaceId = '0be79c7a-aaf6-4995-a875-25930fcaf485';
                parsedQuery.where = Object.assign(Object.assign({}, parsedQuery.where), { workspaceId: testWorkspaceId });
                console.log('🔍 TaskController - Query final:', JSON.stringify(parsedQuery, null, 2));
                const results = yield this.taskService.findAll(parsedQuery);
                console.log('✅ TaskController - Resultados encontrados:', results.length);
                console.log('✅ TaskController - Resultados:', results);
                return results;
            }
            catch (error) {
                console.error('❌ TaskController - Erro no teste de busca:', error);
                throw error;
            }
        });
    }
    findOne(id, query) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔍 TaskController - Buscando task:', id);
                return yield this.taskService.findOne(id, query);
            }
            catch (error) {
                console.error('❌ TaskController - Erro ao buscar task:', error);
                throw error;
            }
        });
    }
    create(body, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                console.log('🚀 TaskController - Criando nova task');
                const userId = (_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a.sub;
                if (!userId) {
                    throw new common_1.BadRequestException('User ID não encontrado');
                }
                const profile = yield this.prisma.profile.findUnique({
                    where: { id: userId },
                    select: { workspaceSelectedId: true },
                });
                if (!(profile === null || profile === void 0 ? void 0 : profile.workspaceSelectedId)) {
                    throw new common_1.BadRequestException('Usuário não possui workspace selecionado');
                }
                body.workspaceId = profile.workspaceSelectedId;
                return yield this.taskService.create(body);
            }
            catch (error) {
                console.error('❌ TaskController - Erro ao criar task:', error);
                throw error;
            }
        });
    }
    update(id, body, req) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            try {
                console.log('🔄 TaskController - Atualizando task:', id, 'com dados:', body);
                const userId = (_a = req === null || req === void 0 ? void 0 : req.user) === null || _a === void 0 ? void 0 : _a.sub;
                const workspaceId = (_b = req === null || req === void 0 ? void 0 : req.user) === null || _b === void 0 ? void 0 : _b.workspaceId;
                console.log('🔍 TaskController - User ID:', userId, 'Workspace ID:', workspaceId);
                if (!userId) {
                    throw new common_1.BadRequestException('User ID não encontrado');
                }
                return yield this.taskService.update(id, body);
            }
            catch (error) {
                console.error('❌ TaskController - Erro ao atualizar task:', error);
                throw error;
            }
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🗑️ TaskController - Deletando task:', id);
                return yield this.taskService.remove(id);
            }
            catch (error) {
                console.error('❌ TaskController - Erro ao deletar task:', error);
                throw error;
            }
        });
    }
    execute(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (id === 'gcloud') {
                    throw new common_1.BadRequestException('Use /api/tasks/gcloud/execute para execuções do Google Cloud Scheduler');
                }
                console.log('▶️ TaskController - Executando task:', id);
                return yield this.taskService.execute(id);
            }
            catch (error) {
                console.error('❌ TaskController - Erro ao executar task:', error);
                throw error;
            }
        });
    }
    getWorkerStatus() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('📊 TaskController - Buscando status do worker');
                return yield this.taskWorkerService.getWorkerStatus();
            }
            catch (error) {
                console.error('❌ TaskController - Erro ao buscar status do worker:', error);
                throw error;
            }
        });
    }
    enableWorker() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔄 TaskController - Habilitando worker');
                yield this.taskWorkerService.enableWorker();
                return { message: 'Worker habilitado com sucesso' };
            }
            catch (error) {
                console.error('❌ TaskController - Erro ao habilitar worker:', error);
                throw error;
            }
        });
    }
    disableWorker() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔄 TaskController - Desabilitando worker');
                yield this.taskWorkerService.disableWorker();
                return { message: 'Worker desabilitado com sucesso' };
            }
            catch (error) {
                console.error('❌ TaskController - Erro ao desabilitar worker:', error);
                throw error;
            }
        });
    }
    runWorker() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🚀 TaskController - Executando worker manualmente');
                const result = yield this.taskWorkerService.runWorker();
                return {
                    message: 'Worker executado com sucesso',
                    processedExecutions: result.processedExecutions,
                    failedExecutions: result.failedExecutions,
                };
            }
            catch (error) {
                console.error('❌ TaskController - Erro ao executar worker:', error);
                throw error;
            }
        });
    }
    getQueueStatus() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('📊 TaskController - Buscando status da fila');
                return yield this.taskService.getQueueStatus();
            }
            catch (error) {
                console.error('❌ TaskController - Erro ao buscar status da fila:', error);
                throw error;
            }
        });
    }
    reactivateTask(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🔄 TaskController - Reativando task:', id);
                return yield this.taskService.reactivateTask(id);
            }
            catch (error) {
                console.error('❌ TaskController - Erro ao reativar task:', error);
                throw error;
            }
        });
    }
    scheduleTask(id, body) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('📅 TaskController - Agendando task:', id);
                const scheduledAt = new Date(body.scheduledAt);
                const priority = body.priority || 0;
                const result = yield this.taskService.scheduleTask(id, scheduledAt, priority);
                return {
                    message: 'Task agendada com sucesso',
                    taskQueueId: result.taskQueue.id,
                    executionId: result.execution.id,
                };
            }
            catch (error) {
                console.error('❌ TaskController - Erro ao agendar task:', error);
                throw error;
            }
        });
    }
};
exports.TaskController = TaskController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('test-search'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "testSearch", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)(':id/execute'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "execute", null);
__decorate([
    (0, common_1.Get)('worker/status'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "getWorkerStatus", null);
__decorate([
    (0, common_1.Post)('worker/enable'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "enableWorker", null);
__decorate([
    (0, common_1.Post)('worker/disable'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "disableWorker", null);
__decorate([
    (0, common_1.Post)('worker/run'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "runWorker", null);
__decorate([
    (0, common_1.Get)('queue/status'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "getQueueStatus", null);
__decorate([
    (0, common_1.Post)(':id/reactivate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "reactivateTask", null);
__decorate([
    (0, common_1.Post)(':id/schedule'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "scheduleTask", null);
exports.TaskController = TaskController = __decorate([
    (0, swagger_1.ApiTags)('tasks'),
    (0, common_1.Controller)('tasks'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [task_service_1.TaskService,
        task_worker_service_1.TaskWorkerService,
        query_parser_service_1.QueryParserService,
        prisma_service_1.PrismaService])
], TaskController);
//# sourceMappingURL=task.controller.js.map