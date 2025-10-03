import { PrismaService } from '../../prisma/prisma.service';
export interface NodeExecutionData {
    nodeId: string;
    nodeType: string;
    input: any;
    output: any;
    duration: number;
    status: 'success' | 'ERROR' | 'skipped';
}
export interface FlowExecutionMetadata {
    flowId: string;
    executionType: 'flow';
    retryCount?: number;
    attemptNumber?: number;
    startTime?: string;
    endTime?: string;
    finalStatus?: string;
    duration?: number;
    originalThreadId?: string;
    parentExecutionId?: string;
    isRetry?: boolean;
}
export declare class FlowExecutionTracker {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    startFlowExecution(flowId: string): Promise<any>;
    retryFlowExecution(flowId: string, originalThreadId: string): Promise<any>;
    completeFlowExecution(threadId: string, status: 'COMPLETED' | 'failed'): Promise<void>;
    trackNodeExecution(threadId: string, nodeData: NodeExecutionData): Promise<any>;
    private calculateDuration;
    private getCurrentMetadata;
    private getNextExecutionOrder;
    getExecutionById(threadId: string): Promise<any>;
    getFlowExecutions(flowId: string): Promise<any[]>;
    updateExecutionMetadata(threadId: string, metadata: any): Promise<void>;
}
