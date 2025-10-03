"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FlowModule = void 0;
const common_1 = require("@nestjs/common");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
const generic_prisma_repository_1 = require("../../repositories/prisma/generic-prisma-repository");
const prisma_module_1 = require("../../prisma/prisma.module");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_module_1 = require("../../query-parser/query-parser.module");
const flow_controller_1 = require("./flow.controller");
const flow_service_1 = require("./flow.service");
const flow_execution_tracker_service_1 = require("./flow-execution-tracker.service");
const flow_analytics_service_1 = require("./flow-analytics.service");
const flow_analytics_controller_1 = require("./flow-analytics.controller");
const flow_execution_controller_1 = require("./flow-execution.controller");
let FlowModule = class FlowModule {
};
exports.FlowModule = FlowModule;
exports.FlowModule = FlowModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, query_parser_module_1.QueryParserModule],
        controllers: [
            flow_controller_1.FlowController,
            flow_analytics_controller_1.FlowAnalyticsController,
            flow_execution_controller_1.FlowExecutionController,
        ],
        providers: [
            flow_service_1.FlowService,
            flow_execution_tracker_service_1.FlowExecutionTracker,
            flow_analytics_service_1.FlowAnalytics,
            {
                provide: (generic_repositorie_methods_1.GenericRepositoryMethod),
                useFactory: (prisma) => new generic_prisma_repository_1.GenericPrismaRepository('Flow', prisma, {
                    workspace: true,
                }),
                inject: [prisma_service_1.PrismaService],
            },
        ],
        exports: [flow_service_1.FlowService, flow_execution_tracker_service_1.FlowExecutionTracker, flow_analytics_service_1.FlowAnalytics],
    })
], FlowModule);
//# sourceMappingURL=flow.module.js.map