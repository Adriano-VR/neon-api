"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SquadModule = void 0;
const common_1 = require("@nestjs/common");
const squad_service_1 = require("./squad.service");
const squad_controller_1 = require("./squad.controller");
const public_squad_controller_1 = require("./public-squad.controller");
const prisma_module_1 = require("../../prisma/prisma.module");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const auth_module_1 = require("../../auth/auth.module");
const plan_limits_service_1 = require("../../common/services/plan-limits.service");
let SquadModule = class SquadModule {
};
exports.SquadModule = SquadModule;
exports.SquadModule = SquadModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, auth_module_1.AuthModule],
        controllers: [squad_controller_1.SquadController, public_squad_controller_1.PublicSquadController],
        providers: [squad_service_1.SquadService, query_parser_service_1.QueryParserService, plan_limits_service_1.PlanLimitsService],
        exports: [squad_service_1.SquadService],
    })
], SquadModule);
//# sourceMappingURL=squad.module.js.map