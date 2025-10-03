interface AgentConfig {
    name?: string;
    toolsConfig?: {
        enableAgnoTools?: boolean;
        selectedAgnoTools?: string[];
        customTools?: CustomTool[];
        mcpConnections?: McpConnection[];
    };
}
interface CustomTool {
    id: string;
    name: string;
    functionName: string;
    code: string;
    description?: string;
}
interface McpConnection {
    id: string;
    name: string;
    source: 'workspace' | 'external';
    mcpServerId?: string;
    url?: string;
    transport?: string;
    command?: string;
    headers?: Record<string, string>;
}
export declare class AgentExecutor {
    private readonly logger;
    private agentConfig;
    private tools;
    private mcpConnections;
    constructor(agentConfig: AgentConfig);
    setupTools(): Promise<void>;
    private setupAgnoTools;
    private setupCustomTools;
    private setupMcpConnections;
    private createMcpConnection;
    private createExternalMcpConnection;
    executeAgent(message: string, userId: string): Promise<string>;
    private getMcpServerConfig;
}
export declare function runAgentWithTools(agentConfig: AgentConfig, message: string, userId: string): Promise<string>;
export {};
