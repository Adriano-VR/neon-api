"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlanLimitExceededException = void 0;
const common_1 = require("@nestjs/common");
class PlanLimitExceededException extends common_1.HttpException {
    constructor(planCheckResult) {
        const message = `🔒 Limite do plano excedido: ${planCheckResult.message}`;
        super({
            statusCode: common_1.HttpStatus.FORBIDDEN,
            error: 'Plan Limit Exceeded',
            message,
            code: 'PLAN_LIMIT_EXCEEDED',
            data: planCheckResult,
        }, common_1.HttpStatus.FORBIDDEN);
        this.code = 'PLAN_LIMIT_EXCEEDED';
        this.data = planCheckResult;
        this.statusCode = common_1.HttpStatus.FORBIDDEN;
    }
}
exports.PlanLimitExceededException = PlanLimitExceededException;
//# sourceMappingURL=plan-limit.exception.js.map