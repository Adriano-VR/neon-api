import { HttpException, HttpStatus } from '@nestjs/common';
import { PlanCheckResult } from '../types/plan-limits.types';

export class PlanLimitExceededException extends HttpException {
  public readonly code: string;
  public readonly data: PlanCheckResult;
  public readonly statusCode: number;

  constructor(planCheckResult: PlanCheckResult) {
    const message = `🔒 Limite do plano excedido: ${planCheckResult.message}`;

    super(
      {
        statusCode: HttpStatus.FORBIDDEN,
        error: 'Plan Limit Exceeded',
        message,
        code: 'PLAN_LIMIT_EXCEEDED',
        data: planCheckResult,
      },
      HttpStatus.FORBIDDEN,
    );

    this.code = 'PLAN_LIMIT_EXCEEDED';
    this.data = planCheckResult;
    this.statusCode = HttpStatus.FORBIDDEN;
  }
}
