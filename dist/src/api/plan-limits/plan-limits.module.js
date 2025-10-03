"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlanLimitsModule = void 0;
const common_1 = require("@nestjs/common");
const plan_limits_controller_1 = require("./plan-limits.controller");
const plan_limits_service_1 = require("../../common/services/plan-limits.service");
const plan_limits_guard_1 = require("../../common/guards/plan-limits.guard");
const prisma_module_1 = require("../../prisma/prisma.module");
let PlanLimitsModule = class PlanLimitsModule {
};
exports.PlanLimitsModule = PlanLimitsModule;
exports.PlanLimitsModule = PlanLimitsModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule],
        controllers: [plan_limits_controller_1.PlanLimitsController],
        providers: [plan_limits_service_1.PlanLimitsService, plan_limits_guard_1.PlanLimitsGuard],
        exports: [plan_limits_service_1.PlanLimitsService, plan_limits_guard_1.PlanLimitsGuard],
    })
], PlanLimitsModule);
//# sourceMappingURL=plan-limits.module.js.map