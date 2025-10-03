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
var GCloudTaskController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GCloudTaskController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const gcloud_task_service_1 = require("./gcloud-task.service");
let GCloudTaskController = GCloudTaskController_1 = class GCloudTaskController {
    constructor(gcloudTaskService) {
        this.gcloudTaskService = gcloudTaskService;
        this.logger = new common_1.Logger(GCloudTaskController_1.name);
    }
    executeTask(body) {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('☁️ GCloudTaskController - Delegando execução para GCloudTaskService');
            return yield this.gcloudTaskService.executeTask(body);
        });
    }
    healthCheck() {
        return __awaiter(this, void 0, void 0, function* () {
            this.logger.log('🏥 GCloudTaskController - Delegando health check para GCloudTaskService');
            return yield this.gcloudTaskService.healthCheck();
        });
    }
};
exports.GCloudTaskController = GCloudTaskController;
__decorate([
    (0, common_1.Post)('execute'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({
        summary: 'Executa TaskExecution via Google Cloud Scheduler',
        description: 'Endpoint chamado pelo Google Cloud Scheduler para executar tasks agendadas',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'TaskExecution executada com sucesso',
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Dados inválidos ou task não encontrada',
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], GCloudTaskController.prototype, "executeTask", null);
__decorate([
    (0, common_1.Post)('health'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({
        summary: 'Health check para Google Cloud Scheduler',
        description: 'Endpoint para verificar se o serviço está funcionando',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], GCloudTaskController.prototype, "healthCheck", null);
exports.GCloudTaskController = GCloudTaskController = GCloudTaskController_1 = __decorate([
    (0, swagger_1.ApiTags)('gcloud-tasks'),
    (0, common_1.Controller)('tasks/gcloud'),
    __metadata("design:paramtypes", [gcloud_task_service_1.GCloudTaskService])
], GCloudTaskController);
//# sourceMappingURL=gcloud-task.controller.js.map