import { FlowExecutionTracker } from './flow-execution-tracker.service';
export declare class ExecuteFlowDto {
    input?: any;
    metadata?: any;
}
export declare class TrackNodeExecutionDto {
    nodeId: string;
    nodeType: string;
    input: any;
    output: any;
    duration: number;
    status: 'success' | 'ERROR' | 'skipped';
}
export declare class FlowExecutionController {
    private readonly flowExecutionTracker;
    constructor(flowExecutionTracker: FlowExecutionTracker);
    startFlowExecution(flowId: string, executeFlowDto: ExecuteFlowDto): Promise<{
        threadId: any;
        flowId: any;
        status: any;
        startTime: any;
        message: string;
    }>;
    retryFlowExecution(flowId: string, body: {
        originalThreadId: string;
    }): Promise<{
        threadId: any;
        flowId: any;
        status: any;
        startTime: any;
        originalThreadId: string;
        message: string;
    }>;
    completeFlowExecution(flowId: string, body: {
        threadId: string;
        status: 'COMPLETED' | 'failed';
    }): Promise<{
        threadId: string;
        status: "COMPLETED" | "failed";
        message: string;
    }>;
    trackNodeExecution(flowId: string, trackNodeDto: TrackNodeExecutionDto & {
        threadId: string;
    }): Promise<{
        dialogId: any;
        nodeId: string;
        status: "ERROR" | "success" | "skipped";
        duration: number;
        message: string;
    }>;
    completeSpecificExecution(flowId: string, threadId: string, body: {
        status: 'COMPLETED' | 'failed';
    }): Promise<{
        threadId: string;
        status: "COMPLETED" | "failed";
        message: string;
    }>;
}
