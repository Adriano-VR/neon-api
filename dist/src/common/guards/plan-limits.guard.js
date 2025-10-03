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
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var PlanLimitsGuard_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlanLimitQuantity = exports.PlanLimitAction = exports.RequirePlanLimit = exports.PlanLimitsGuard = exports.PLAN_LIMIT_QUANTITY_KEY = exports.PLAN_LIMIT_ACTION_KEY = exports.PLAN_LIMIT_KEY = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const plan_limits_service_1 = require("../services/plan-limits.service");
const plan_limit_exception_1 = require("../exceptions/plan-limit.exception");
exports.PLAN_LIMIT_KEY = 'planLimit';
exports.PLAN_LIMIT_ACTION_KEY = 'planLimitAction';
exports.PLAN_LIMIT_QUANTITY_KEY = 'planLimitQuantity';
let PlanLimitsGuard = PlanLimitsGuard_1 = class PlanLimitsGuard {
    constructor(reflector, planLimitsService) {
        this.reflector = reflector;
        this.planLimitsService = planLimitsService;
        this.logger = new common_1.Logger(PlanLimitsGuard_1.name);
    }
    canActivate(context) {
        return __awaiter(this, void 0, void 0, function* () {
            const planLimitMetadata = this.reflector.get(exports.PLAN_LIMIT_KEY, context.getHandler());
            if (!planLimitMetadata) {
                return true;
            }
            const request = context.switchToHttp().getRequest();
            const { action, quantity = 1, field } = planLimitMetadata;
            const workspaceId = this.extractWorkspaceId(request);
            if (!workspaceId) {
                this.logger.warn('⚠️ WorkspaceId não encontrado na requisição');
                return true;
            }
            let actualQuantity = quantity;
            if (field) {
                const extractedQuantity = this.extractQuantityFromRequest(request, field);
                if (extractedQuantity !== undefined) {
                    actualQuantity = extractedQuantity;
                }
            }
            this.logger.log(`🔒 Verificando limite para ação: ${action}, quantidade: ${actualQuantity}`);
            try {
                const planCheck = yield this.planLimitsService.checkPlanLimits(workspaceId, action, actualQuantity);
                if (!planCheck.allowed) {
                    this.logger.warn(`❌ Limite excedido para workspace: ${workspaceId}, ação: ${action}`);
                    throw new plan_limit_exception_1.PlanLimitExceededException(planCheck);
                }
                this.logger.log(`✅ Limite permitido para workspace: ${workspaceId}, ação: ${action}`);
                return true;
            }
            catch (error) {
                if (error instanceof plan_limit_exception_1.PlanLimitExceededException) {
                    throw error;
                }
                this.logger.error(`💥 Erro ao verificar limites: ${error.message}`);
                return true;
            }
        });
    }
    extractWorkspaceId(request) {
        var _a, _b, _c, _d;
        const sources = [
            (_a = request.body) === null || _a === void 0 ? void 0 : _a.workspaceId,
            (_b = request.params) === null || _b === void 0 ? void 0 : _b.workspaceId,
            (_c = request.query) === null || _c === void 0 ? void 0 : _c.workspaceId,
            (_d = request.user) === null || _d === void 0 ? void 0 : _d.workspaceId,
        ];
        for (const source of sources) {
            if (source && typeof source === 'string') {
                return source;
            }
        }
        return null;
    }
    extractQuantityFromRequest(request, field) {
        var _a, _b, _c;
        const sources = [
            (_a = request.body) === null || _a === void 0 ? void 0 : _a[field],
            (_b = request.params) === null || _b === void 0 ? void 0 : _b[field],
            (_c = request.query) === null || _c === void 0 ? void 0 : _c[field],
        ];
        for (const source of sources) {
            if (source !== undefined && source !== null) {
                const num = Number(source);
                if (!isNaN(num) && num > 0) {
                    return num;
                }
            }
        }
        return undefined;
    }
    check(workspaceId_1, action_1) {
        return __awaiter(this, arguments, void 0, function* (workspaceId, action, quantity = 1) {
            return this.planLimitsService.checkPlanLimits(workspaceId, action, quantity);
        });
    }
};
exports.PlanLimitsGuard = PlanLimitsGuard;
exports.PlanLimitsGuard = PlanLimitsGuard = PlanLimitsGuard_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector,
        plan_limits_service_1.PlanLimitsService])
], PlanLimitsGuard);
const RequirePlanLimit = (metadata) => {
    return (target, propertyKey, descriptor) => {
        Reflect.defineMetadata(exports.PLAN_LIMIT_KEY, metadata, descriptor.value);
        return descriptor;
    };
};
exports.RequirePlanLimit = RequirePlanLimit;
const PlanLimitAction = (action) => {
    return (target, propertyKey, descriptor) => {
        Reflect.defineMetadata(exports.PLAN_LIMIT_ACTION_KEY, action, descriptor.value);
        return descriptor;
    };
};
exports.PlanLimitAction = PlanLimitAction;
const PlanLimitQuantity = (quantity) => {
    return (target, propertyKey, descriptor) => {
        Reflect.defineMetadata(exports.PLAN_LIMIT_QUANTITY_KEY, quantity, descriptor.value);
        return descriptor;
    };
};
exports.PlanLimitQuantity = PlanLimitQuantity;
//# sourceMappingURL=plan-limits.guard.js.map