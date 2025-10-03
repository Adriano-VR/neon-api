"use strict";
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
const testing_1 = require("@nestjs/testing");
const gcloud_task_controller_1 = require("../src/api/task/gcloud-task.controller");
const gcloud_task_service_1 = require("../src/api/task/gcloud-task.service");
describe('GCloudTaskController', () => {
    let controller;
    let gcloudTaskService;
    beforeEach(() => __awaiter(void 0, void 0, void 0, function* () {
        const mockGCloudTaskService = {
            executeTask: jest.fn(),
            healthCheck: jest.fn(),
        };
        const module = yield testing_1.Test.createTestingModule({
            controllers: [gcloud_task_controller_1.GCloudTaskController],
            providers: [
                {
                    provide: gcloud_task_service_1.GCloudTaskService,
                    useValue: mockGCloudTaskService,
                },
            ],
        }).compile();
        controller = module.get(gcloud_task_controller_1.GCloudTaskController);
        gcloudTaskService = module.get(gcloud_task_service_1.GCloudTaskService);
    }));
    afterEach(() => {
        jest.clearAllMocks();
    });
    describe('executeTask', () => {
        it('deve delegar execução para GCloudTaskService', () => __awaiter(void 0, void 0, void 0, function* () {
            const requestBody = {
                taskId: 'test-task-123',
                executionType: 'scheduled',
            };
            const mockResult = {
                success: true,
                message: 'Task executada com sucesso',
                executionId: 'execution-123',
                taskId: 'test-task-123',
            };
            gcloudTaskService.executeTask.mockResolvedValue(mockResult);
            const result = yield controller.executeTask(requestBody);
            expect(result).toEqual(mockResult);
            expect(gcloudTaskService.executeTask).toHaveBeenCalledWith(requestBody);
        }));
    });
    describe('healthCheck', () => {
        it('deve delegar health check para GCloudTaskService', () => __awaiter(void 0, void 0, void 0, function* () {
            const mockResult = {
                success: true,
                message: 'Serviço funcionando corretamente',
                timestamp: new Date().toISOString(),
                service: 'gcloud-task-executor',
            };
            gcloudTaskService.healthCheck.mockResolvedValue(mockResult);
            const result = yield controller.healthCheck();
            expect(result).toEqual(mockResult);
            expect(gcloudTaskService.healthCheck).toHaveBeenCalled();
        }));
    });
});
//# sourceMappingURL=gcloud-task.controller.test.js.map