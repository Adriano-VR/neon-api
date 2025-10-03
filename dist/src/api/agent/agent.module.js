"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgentModule = void 0;
const common_1 = require("@nestjs/common");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
const generic_prisma_repository_1 = require("../../repositories/prisma/generic-prisma-repository");
const plan_limits_service_1 = require("../../common/services/plan-limits.service");
const prisma_module_1 = require("../../prisma/prisma.module");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_module_1 = require("../../query-parser/query-parser.module");
const agent_controller_1 = require("./agent.controller");
const agent_service_1 = require("./agent.service");
const public_agent_controller_1 = require("./public-agent.controller");
const deployer_vercel_controller_1 = require("./vercel/deployer-vercel.controller");
const deployer_vercel_service_1 = require("./vercel/deployer-vercel.service");
let AgentModule = class AgentModule {
};
exports.AgentModule = AgentModule;
exports.AgentModule = AgentModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, query_parser_module_1.QueryParserModule],
        controllers: [agent_controller_1.AgentController, public_agent_controller_1.PublicAgentController, deployer_vercel_controller_1.DeployerVercelController],
        providers: [
            agent_service_1.AgentService,
            plan_limits_service_1.PlanLimitsService,
            deployer_vercel_service_1.DeployerVercelService,
            {
                provide: (generic_repositorie_methods_1.GenericRepositoryMethod),
                useFactory: (prisma) => new generic_prisma_repository_1.GenericPrismaRepository('Agent', prisma, {
                    model: {
                        include: {
                            provider: true,
                        },
                    },
                }),
                inject: [prisma_service_1.PrismaService],
            },
        ],
        exports: [agent_service_1.AgentService],
    })
], AgentModule);
//# sourceMappingURL=agent.module.js.map