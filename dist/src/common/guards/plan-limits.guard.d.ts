import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PlanLimitsService } from '../services/plan-limits.service';
import { PlanAction } from '../types/plan-limits.types';
export declare const PLAN_LIMIT_KEY = "planLimit";
export declare const PLAN_LIMIT_ACTION_KEY = "planLimitAction";
export declare const PLAN_LIMIT_QUANTITY_KEY = "planLimitQuantity";
export interface PlanLimitMetadata {
    action: PlanAction;
    quantity?: number;
    field?: string;
}
export declare class PlanLimitsGuard implements CanActivate {
    private readonly reflector;
    private readonly planLimitsService;
    private readonly logger;
    constructor(reflector: Reflector, planLimitsService: PlanLimitsService);
    canActivate(context: ExecutionContext): Promise<boolean>;
    private extractWorkspaceId;
    private extractQuantityFromRequest;
    check(workspaceId: string, action: PlanAction, quantity?: number): Promise<import("../types/plan-limits.types").PlanCheckResult>;
}
export declare const RequirePlanLimit: (metadata: PlanLimitMetadata) => (target: any, propertyKey: string, descriptor: PropertyDescriptor) => PropertyDescriptor;
export declare const PlanLimitAction: (action: PlanAction) => (target: any, propertyKey: string, descriptor: PropertyDescriptor) => PropertyDescriptor;
export declare const PlanLimitQuantity: (quantity: number) => (target: any, propertyKey: string, descriptor: PropertyDescriptor) => PropertyDescriptor;
