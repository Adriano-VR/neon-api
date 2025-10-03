export declare class AgnoService {
    private readonly logger;
    private readonly agnoBaseUrl;
    streamWithAgno(message: string, agentId: string, userId: string, threadId: string, agentConfig: {
        id: string;
        slug: string;
        name: string;
        instructions: string;
        model: {
            provider: string;
            modelName: string;
            temperature?: number;
            maxTokens?: number;
        };
        apiKey: string;
        baseUrl?: string;
        vectorStoreId?: string;
        credentials?: any;
        mcpServersJson?: any;
    }): Promise<{
        content: {
            payload: {
                text: string;
            };
        };
    }>;
    private testConnection;
}
