import { HttpException } from '@nestjs/common';
import { PlanCheckResult } from '../types/plan-limits.types';
export declare class PlanLimitExceededException extends HttpException {
    readonly code: string;
    readonly data: PlanCheckResult;
    readonly statusCode: number;
    constructor(planCheckResult: PlanCheckResult);
}
