export interface VoltAgentTextResponse {
    success: boolean;
    data: Data;
}
interface Data {
    text: string;
    usage: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
        cachedInputTokens: number;
        reasoningTokens: number;
    };
    finishReason: string;
    toolCalls: any[];
    toolResults: any[];
}
export {};
