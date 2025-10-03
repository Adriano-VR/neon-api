"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskModule = void 0;
const common_1 = require("@nestjs/common");
const prisma_module_1 = require("../../prisma/prisma.module");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const agent_volt_service_1 = require("../../services/agent-volt.service");
const google_cloud_scheduler_service_1 = require("../../services/google-cloud-scheduler.service");
const chat_module_1 = require("../chat/chat.module");
const task_worker_service_1 = require("./task-worker.service");
const task_controller_1 = require("./task.controller");
const gcloud_task_controller_1 = require("./gcloud-task.controller");
const gcloud_task_service_1 = require("./gcloud-task.service");
const task_service_1 = require("./task.service");
let TaskModule = class TaskModule {
};
exports.TaskModule = TaskModule;
exports.TaskModule = TaskModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, chat_module_1.ChatModule],
        controllers: [gcloud_task_controller_1.GCloudTaskController, task_controller_1.TaskController],
        providers: [
            task_service_1.TaskService,
            task_worker_service_1.TaskWorkerService,
            gcloud_task_service_1.GCloudTaskService,
            query_parser_service_1.QueryParserService,
            agent_volt_service_1.AgentVoltService,
            google_cloud_scheduler_service_1.GoogleCloudSchedulerService,
        ],
        exports: [task_service_1.TaskService, task_worker_service_1.TaskWorkerService, google_cloud_scheduler_service_1.GoogleCloudSchedulerService],
    })
], TaskModule);
//# sourceMappingURL=task.module.js.map