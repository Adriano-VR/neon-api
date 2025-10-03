export interface VoltAgentTextResponse {
    success: boolean
    data: Data
}

interface Data {
    text: string,
    usage: {
        promptTokens: number,
        completionTokens: number,
        totalTokens: number,
        cachedInputTokens: number,
        reasoningTokens: number
    },
    finishReason: string,
    toolCalls: any[],
    toolResults: any[]
}

interface Provider {
    steps: Step[]
}

interface Step {
    content: Content[]
    finishReason: string
    usage: Usage
    warnings: any[]
    request: Request
    response: Response
    providerMetadata: ProviderMetadata
}

interface Content {
    type: string
    text: string
}

interface Usage {
    inputTokens: number
    outputTokens: number
    totalTokens: number
    cachedInputTokens: number
}

interface Request {
    body: string
}

interface Response {
    id: string
    timestamp: string
    modelId: string
    headers: Headers
    body: Body
    messages: Message2[]
}

interface Headers {
    connection: string
    "content-encoding": string
    "content-type": string
    date: string
    server: string
    "set-cookie": string
    "strict-transport-security": string
    "transfer-encoding": string
    vary: string
    "x-log-id": string
}

interface Body {
    choices: Choice[]
    created: number
    id: string
    model: string
    request_id: string
    usage: Usage2
}

interface Choice {
    finish_reason: string
    index: number
    message: Message
}

interface Message {
    content: string
    reasoning_content: string
    role: string
}

interface Usage2 {
    completion_tokens: number
    prompt_tokens: number
    prompt_tokens_details: PromptTokensDetails
    total_tokens: number
}

interface PromptTokensDetails {
    cached_tokens: number
}

interface Message2 {
    role: string
    content: Content2[]
}

interface Content2 {
    type: string
    text: string
}

interface ProviderMetadata {
    zai: Zai
}

interface Zai { }

interface Usage3 {
    promptTokens: number
    completionTokens: number
    totalTokens: number
    cachedInputTokens: number
}

interface UserContext { }
