import { PrismaService } from '../../prisma/prisma.service';
export interface FlowStats {
    total: number;
    completed: number;
    failed: number;
    successRate: number;
    averageDuration: number;
    totalRetries: number;
    retrySuccessRate: number;
}
export interface NodeExecutionStats {
    nodeId: string;
    nodeType: string;
    executionCount: number;
    successCount: number;
    errorCount: number;
    averageDuration: number;
    lastExecutedAt: Date;
}
export interface ExecutionTimeline {
    threadId: string;
    startTime: Date;
    endTime: Date;
    duration: number;
    status: string;
    nodeCount: number;
    isRetry: boolean;
}
export declare class FlowAnalytics {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    getFlowStats(flowId: string): Promise<FlowStats>;
    getFlowExecutions(flowId: string): Promise<any[]>;
    getOriginalFlowExecutions(flowId: string): Promise<any[]>;
    getRetriesForExecution(originalThreadId: string): Promise<any[]>;
    getExecutionEvents(threadId: string): Promise<any[]>;
    getNodeExecutionStats(flowId: string): Promise<NodeExecutionStats[]>;
    getExecutionTimeline(flowId: string, days?: number): Promise<ExecutionTimeline[]>;
    getRunningExecutions(flowId: string): Promise<any[]>;
    getExecutionsByPeriod(flowId: string, startDate: Date, endDate: Date): Promise<any[]>;
    getTopExecutedNodes(flowId: string, limit?: number): Promise<any[]>;
    getTopErrorNodes(flowId: string, limit?: number): Promise<any[]>;
}
