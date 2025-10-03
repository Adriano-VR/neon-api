import { FlowAnalytics } from './flow-analytics.service';
import { FlowExecutionTracker } from './flow-execution-tracker.service';
export declare class FlowAnalyticsController {
    private readonly flowAnalytics;
    private readonly flowExecutionTracker;
    constructor(flowAnalytics: FlowAnalytics, flowExecutionTracker: FlowExecutionTracker);
    getFlowStats(flowId: string): Promise<import("./flow-analytics.service").FlowStats>;
    getFlowExecutions(flowId: string): Promise<any[]>;
    getOriginalFlowExecutions(flowId: string): Promise<any[]>;
    getRunningExecutions(flowId: string): Promise<any[]>;
    getExecutionsByPeriod(flowId: string, startDate: string, endDate: string): Promise<any[]>;
    getExecutionById(flowId: string, threadId: string): Promise<any>;
    getExecutionEvents(flowId: string, threadId: string): Promise<any[]>;
    getRetriesForExecution(flowId: string, threadId: string): Promise<any[]>;
    getNodeExecutionStats(flowId: string): Promise<import("./flow-analytics.service").NodeExecutionStats[]>;
    getTopExecutedNodes(flowId: string, limit?: number): Promise<any[]>;
    getTopErrorNodes(flowId: string, limit?: number): Promise<any[]>;
    getExecutionTimeline(flowId: string, days?: number): Promise<import("./flow-analytics.service").ExecutionTimeline[]>;
}
