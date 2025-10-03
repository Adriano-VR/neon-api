import type { AssistantModelMessage, ModelMessage, ToolModelMessage } from "@ai-sdk/provider-utils";
import type { UIMessage } from "ai";
export declare function convertResponseMessagesToUIMessages(responseMessages: (AssistantModelMessage | ToolModelMessage)[]): Promise<UIMessage[]>;
export declare function convertModelMessagesToUIMessages(messages: ModelMessage[]): UIMessage[];
