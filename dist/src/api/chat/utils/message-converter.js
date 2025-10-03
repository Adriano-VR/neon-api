"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.convertResponseMessagesToUIMessages = convertResponseMessagesToUIMessages;
exports.convertModelMessagesToUIMessages = convertModelMessagesToUIMessages;
const crypto = require("node:crypto");
function convertResponseMessagesToUIMessages(responseMessages) {
    return __awaiter(this, void 0, void 0, function* () {
        const uiMessage = {
            id: crypto.randomUUID(),
            role: "assistant",
            parts: [],
        };
        const toolPartsById = new Map();
        for (const message of responseMessages) {
            if (message.role === "assistant" && message.content) {
                if (typeof message.content === "string") {
                    if (message.content.trim()) {
                        pushTextPart(uiMessage.parts, message.content);
                    }
                    continue;
                }
                for (const contentPart of message.content) {
                    switch (contentPart.type) {
                        case "text": {
                            if (contentPart.text && contentPart.text.length > 0) {
                                pushTextPart(uiMessage.parts, contentPart.text, contentPart.providerOptions);
                            }
                            break;
                        }
                        case "reasoning": {
                            if (contentPart.text && contentPart.text.length > 0) {
                                uiMessage.parts.push(Object.assign({ type: "reasoning", text: contentPart.text }, (contentPart.providerOptions
                                    ? { providerMetadata: contentPart.providerOptions }
                                    : {})));
                            }
                            break;
                        }
                        case "tool-call": {
                            const toolPart = Object.assign(Object.assign({ type: `tool-${contentPart.toolName}`, toolCallId: contentPart.toolCallId, state: "input-available", input: contentPart.input || {} }, (contentPart.providerOptions
                                ? { callProviderMetadata: contentPart.providerOptions }
                                : {})), (contentPart.providerExecuted != null
                                ? { providerExecuted: contentPart.providerExecuted }
                                : {}));
                            uiMessage.parts.push(toolPart);
                            toolPartsById.set(contentPart.toolCallId, toolPart);
                            break;
                        }
                        case "tool-result": {
                            const existing = toolPartsById.get(contentPart.toolCallId);
                            if (existing) {
                                existing.state = "output-available";
                                existing.output = contentPart.output;
                                existing.providerExecuted = true;
                            }
                            else {
                                const resultPart = {
                                    type: `tool-${contentPart.toolName}`,
                                    toolCallId: contentPart.toolCallId,
                                    state: "output-available",
                                    input: {},
                                    output: contentPart.output,
                                    providerExecuted: true,
                                };
                                uiMessage.parts.push(resultPart);
                                toolPartsById.set(contentPart.toolCallId, resultPart);
                            }
                            break;
                        }
                        case "file": {
                            let url;
                            if (contentPart.data instanceof URL) {
                                url = contentPart.data.toString();
                            }
                            else if (typeof contentPart.data === "string") {
                                url = `data:${contentPart.mediaType};base64,${contentPart.data}`;
                            }
                            else {
                                const base64 = Buffer.from(contentPart.data).toString("base64");
                                url = `data:${contentPart.mediaType};base64,${base64}`;
                            }
                            uiMessage.parts.push({
                                type: "file",
                                mediaType: contentPart.mediaType,
                                url,
                            });
                            break;
                        }
                    }
                }
            }
            else if (message.role === "tool" && message.content) {
                for (const toolResult of message.content) {
                    const existing = toolPartsById.get(toolResult.toolCallId);
                    if (existing) {
                        existing.state = "output-available";
                        existing.output = toolResult.output;
                        existing.providerExecuted = false;
                    }
                    else {
                        const resultPart = {
                            type: `tool-${toolResult.toolName}`,
                            toolCallId: toolResult.toolCallId,
                            state: "output-available",
                            input: {},
                            output: toolResult.output,
                            providerExecuted: false,
                        };
                        uiMessage.parts.push(resultPart);
                        toolPartsById.set(toolResult.toolCallId, resultPart);
                    }
                }
            }
        }
        return uiMessage.parts.length > 0 ? [uiMessage] : [];
    });
}
function pushTextPart(parts, text, providerOptions) {
    const prev = parts.at(-1);
    if (prev &&
        typeof (prev === null || prev === void 0 ? void 0 : prev.type) === "string" &&
        prev.type.startsWith("tool-") &&
        prev.state === "output-available") {
        parts.push({ type: "step-start" });
    }
    parts.push(Object.assign({ type: "text", text }, (providerOptions ? { providerMetadata: providerOptions } : {})));
}
function convertModelMessagesToUIMessages(messages) {
    const uiMessages = [];
    for (const message of messages) {
        if (message.role === "tool") {
            if (Array.isArray(message.content)) {
                for (const part of message.content) {
                    if (part.type === "tool-result") {
                        uiMessages.push({
                            id: crypto.randomUUID(),
                            role: "assistant",
                            parts: [
                                {
                                    type: `tool-${part.toolName}`,
                                    toolCallId: part.toolCallId,
                                    state: "output-available",
                                    input: {},
                                    output: part.output,
                                    providerExecuted: false,
                                },
                            ],
                        });
                    }
                }
            }
            continue;
        }
        const ui = {
            id: crypto.randomUUID(),
            role: message.role,
            parts: [],
        };
        if (typeof message.content === "string") {
            if (message.content.trim().length > 0) {
                ui.parts.push({ type: "text", text: message.content });
            }
            uiMessages.push(ui);
            continue;
        }
        for (const contentPart of message.content || []) {
            switch (contentPart.type) {
                case "text": {
                    if (contentPart.text && contentPart.text.length > 0) {
                        ui.parts.push(Object.assign({ type: "text", text: contentPart.text }, (contentPart.providerOptions
                            ? { providerMetadata: contentPart.providerOptions }
                            : {})));
                    }
                    break;
                }
                case "reasoning": {
                    if (contentPart.text && contentPart.text.length > 0) {
                        ui.parts.push(Object.assign({ type: "reasoning", text: contentPart.text }, (contentPart.providerOptions
                            ? { providerMetadata: contentPart.providerOptions }
                            : {})));
                    }
                    break;
                }
                case "tool-call": {
                    ui.parts.push(Object.assign(Object.assign({ type: `tool-${contentPart.toolName}`, toolCallId: contentPart.toolCallId, state: "input-available", input: contentPart.input || {} }, (contentPart.providerOptions
                        ? { callProviderMetadata: contentPart.providerOptions }
                        : {})), (contentPart.providerExecuted != null
                        ? { providerExecuted: contentPart.providerExecuted }
                        : {})));
                    break;
                }
                case "tool-result": {
                    ui.parts.push({
                        type: `tool-${contentPart.toolName}`,
                        toolCallId: contentPart.toolCallId,
                        state: "output-available",
                        input: {},
                        output: contentPart.output,
                        providerExecuted: true,
                    });
                    break;
                }
                case "image": {
                    let url;
                    const mediaType = contentPart.mediaType || "image/png";
                    const img = contentPart.image;
                    if (img instanceof URL) {
                        url = img.toString();
                    }
                    else if (typeof img === "string") {
                        if (/^(https?:\/\/|data:)/i.test(img)) {
                            url = img;
                        }
                        else {
                            url = `data:${mediaType};base64,${img}`;
                        }
                    }
                    else {
                        const uint8 = img;
                        const base64 = Buffer.from(uint8).toString("base64");
                        url = `data:${mediaType};base64,${base64}`;
                    }
                    ui.parts.push(Object.assign({ type: "file", mediaType,
                        url }, (contentPart.providerOptions
                        ? { providerMetadata: contentPart.providerOptions }
                        : {})));
                    break;
                }
                case "file": {
                    let url;
                    if (contentPart.data instanceof URL) {
                        url = contentPart.data.toString();
                    }
                    else if (typeof contentPart.data === "string") {
                        if (/^(https?:\/\/|data:)/i.test(contentPart.data)) {
                            url = contentPart.data;
                        }
                        else {
                            url = `data:${contentPart.mediaType};base64,${contentPart.data}`;
                        }
                    }
                    else {
                        const base64 = Buffer.from(contentPart.data).toString("base64");
                        url = `data:${contentPart.mediaType};base64,${base64}`;
                    }
                    ui.parts.push(Object.assign({ type: "file", mediaType: contentPart.mediaType, url }, (contentPart.providerOptions
                        ? { providerMetadata: contentPart.providerOptions }
                        : {})));
                    break;
                }
                default:
                    break;
            }
        }
        uiMessages.push(ui);
    }
    return uiMessages;
}
//# sourceMappingURL=message-converter.js.map