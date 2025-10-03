"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var ChatStreamingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatStreamingService = void 0;
const common_1 = require("@nestjs/common");
const ai_1 = require("ai");
const crypto_1 = require("crypto");
const prisma_service_1 = require("../../prisma/prisma.service");
const agent_volt_service_1 = require("../../services/agent-volt.service");
const agno_service_1 = require("../../services/agno.service");
const token_usage_service_1 = require("../../services/token-usage.service");
const agent_service_1 = require("../agent/agent.service");
const dialog_service_1 = require("../dialog/dialog.service");
const thread_service_1 = require("../thread/thread.service");
let ChatStreamingService = ChatStreamingService_1 = class ChatStreamingService {
    constructor(prisma, tokenUsageService, agentVoltService, agnoService, agentService, threadService, dialogService) {
        this.prisma = prisma;
        this.tokenUsageService = tokenUsageService;
        this.agentVoltService = agentVoltService;
        this.agnoService = agnoService;
        this.agentService = agentService;
        this.threadService = threadService;
        this.dialogService = dialogService;
        this.logger = new common_1.Logger(ChatStreamingService_1.name);
    }
    streamingAi(dto, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const { agentId, userId, threadId } = dto;
            let message = Object.assign({}, dto.message);
            const agent = yield this.getAgent({ agentId, userId });
            if (!agent) {
                throw new common_1.NotFoundException('Agente não encontrado');
            }
            if (agent.status == 'INACTIVE') {
                throw new common_1.BadRequestException('Agente inativo');
            }
            const text = this.extractTextFromMessage(message);
            const thread = yield this.getOrCreateThread({ agent, dto, text });
            console.log('Thread encontrada ou criada:', thread.id);
            const userDialog = yield this.createDialog({
                thread,
                content: [...message.parts],
                sender: {
                    entity: 'USER',
                    identifier: userId,
                    name: 'Usuário',
                    app: 'WEB_CHAT',
                },
                destination: {
                    entity: 'AGENT',
                    identifier: agent.id,
                    name: agent.name,
                    app: 'AGENT',
                },
                metadata: {
                    userId: dto.userId,
                    agentId: agent.id,
                    timestamp: new Date().toISOString(),
                },
            });
            console.log('Dialogo do usuário criado:', userDialog.id);
            yield this.streamWithVoltAgent({
                agent,
                text,
                userId,
                thread,
                res,
                isWidget: dto.isWidget,
            });
        });
    }
    getOrCreateThread(_a) {
        return __awaiter(this, arguments, void 0, function* ({ agent, dto, text, }) {
            let thread = dto.threadId
                ? yield this.threadService.findOne(dto.threadId)
                : null;
            const responsable = {
                entity: 'AGENT',
                identifier: agent.id,
                name: agent.name,
                app: 'AGENT',
            };
            if (!thread) {
                console.log('Criando thread...');
                const threadData = {
                    title: text
                        ? text.length > 30
                            ? text.slice(0, 30).trim() + '...'
                            : text.trim()
                        : 'Nova conversa',
                    responsable: responsable,
                    agents: {
                        connect: {
                            id: agent.id,
                        },
                    },
                    members: {
                        create: {
                            entity: 'USER',
                            entityId: dto.userId,
                        },
                    },
                };
                thread = yield this.threadService.create(threadData);
            }
            return thread;
        });
    }
    createDialog(_a) {
        return __awaiter(this, arguments, void 0, function* ({ thread, content, sender, destination, metadata, }) {
            const dialogData = {
                thread: {
                    connect: {
                        id: thread.id,
                    },
                },
                sender: sender,
                destination: destination,
                content: content,
                metadata: metadata,
                timestamp: new Date(),
            };
            const dialog = yield this.dialogService.create(dialogData);
            return dialog;
        });
    }
    extractTextFromMessage(message) {
        return message.parts && message.parts.length > 0
            ? message.parts.map((part) => part.text || part.content).join('')
            : null;
    }
    getAgent(_a) {
        return __awaiter(this, arguments, void 0, function* ({ agentId, userId, }) {
            try {
                return yield this.prisma.agent.findUnique({
                    where: { id: agentId },
                    include: Object.assign(Object.assign({}, this.getAgentInclude(userId)), { subagents: {
                            include: Object.assign({}, this.getAgentInclude(userId)),
                        } }),
                });
            }
            catch (error) {
                throw new common_1.NotFoundException('Agente não encontrado');
            }
        });
    }
    streamWithVoltAgent(_a) {
        return __awaiter(this, arguments, void 0, function* ({ agent, text, userId, thread, res, isWidget, }) {
            this.logger.log(`🚀 Iniciando stream com AgentVolt para agente ${agent.slug}`);
            const isInitialized = yield this.agentVoltService.isAgentInitialized(agent.slug);
            if (!isInitialized) {
                this.logger.log(`🔄 Inicializando agente ${agent.slug} no AgentVolt...`);
                const success = yield this.agentVoltService.initializeAgent({
                    slug: agent.slug,
                    name: agent.name,
                    instructions: agent.instructions,
                    model: {
                        temperature: 0.7,
                        maxTokens: 4000,
                    },
                });
                if (!success) {
                    throw new Error('Falha ao inicializar agente no AgentVolt');
                }
            }
            const agentVoltStream = yield this.agentVoltService.streamWithAgentVolt(agent.id, text, userId, thread.id, agent, {
                contextLimit: 10,
                temperature: 0.7,
                maxTokens: 1000,
            });
            this.createStream({
                res,
                agentVoltStream,
            }).then(structuredResponse => {
                console.log('Resposta estruturada:', JSON.stringify(structuredResponse, null, 2));
                const assistantDialog = this.createDialog({
                    thread,
                    content: structuredResponse.parts,
                    sender: {
                        entity: 'AGENT',
                        identifier: agent.id,
                        name: agent.name,
                        app: 'AGENT',
                    },
                    destination: {
                        entity: 'USER',
                        identifier: userId,
                        name: 'Usuário',
                        app: 'WEB_CHAT',
                    },
                    metadata: {
                        userId: userId,
                        agentId: agent.id,
                        timestamp: new Date().toISOString(),
                    },
                });
            });
        });
    }
    createStream(_a) {
        return __awaiter(this, arguments, void 0, function* ({ res, agentVoltStream, isChatStreaming = true, inactivityTimeout = 120000, }) {
            if (isChatStreaming && res) {
                res.setHeader('Content-Type', 'text/event-stream');
                res.setHeader('Cache-Control', 'no-cache');
                res.setHeader('Connection', 'keep-alive');
                res.setHeader('x-vercel-ai-ui-message-stream', 'v1');
            }
            let reasoningBuffer = '';
            let textBuffer = '';
            const parts = [{ type: 'step-start' }];
            let isStreamingText = false;
            let isStreamingReasoning = false;
            let buffer = '';
            let inactivityTimer;
            let lastChunkTime = Date.now();
            const resetInactivityTimer = () => {
                if (inactivityTimer)
                    clearTimeout(inactivityTimer);
                lastChunkTime = Date.now();
                inactivityTimer = setTimeout(() => {
                    console.error(`❌ Stream timeout: sem dados por ${inactivityTimeout}ms`);
                    agentVoltStream.destroy(new Error('Stream timeout - inatividade'));
                }, inactivityTimeout);
            };
            const promise = new Promise((resolve, reject) => {
                resetInactivityTimer();
                agentVoltStream.on('data', (chunk) => {
                    resetInactivityTimer();
                    buffer += chunk.toString();
                    const lines = buffer.split('\n');
                    buffer = lines.pop() || '';
                    for (const line of lines) {
                        if (line.trim() === '')
                            continue;
                        if (line.startsWith('data: ')) {
                            const jsonData = line.slice(6);
                            if (jsonData === '[DONE]') {
                                this.logger.log('Stream finalizado');
                                if (isStreamingReasoning && reasoningBuffer) {
                                    parts.push({
                                        type: 'reasoning',
                                        text: reasoningBuffer,
                                        state: 'done',
                                    });
                                }
                                if (isStreamingText && textBuffer) {
                                    parts.push({
                                        type: 'text',
                                        text: textBuffer,
                                        state: 'done',
                                    });
                                }
                                if (!isStreamingText && textBuffer && textBuffer.trim()) {
                                    const hasTextPart = parts.some(p => p.type === 'text');
                                    if (!hasTextPart) {
                                        parts.push({
                                            type: 'text',
                                            text: textBuffer,
                                            state: 'done',
                                        });
                                    }
                                }
                                parts.push({ type: 'step-end' });
                                const finalMessage = {
                                    id: (0, crypto_1.randomUUID)(),
                                    role: 'assistant',
                                    parts: parts,
                                    content: textBuffer,
                                };
                                if (isChatStreaming) {
                                    res === null || res === void 0 ? void 0 : res.end();
                                }
                                resolve(finalMessage);
                                return;
                            }
                            if (jsonData !== '[DONE]') {
                                try {
                                    let data;
                                    try {
                                        data = JSON.parse(jsonData);
                                    }
                                    catch (parseError) {
                                        console.error('❌ Erro ao fazer parse do JSON:', parseError);
                                        console.error('JSON que causou erro:', jsonData);
                                        const textMatch = jsonData.match(/"delta":"([^"]+)"/);
                                        if (textMatch) {
                                            const extractedText = textMatch[1];
                                            console.log('✅ Texto extraído via regex:', extractedText);
                                            data = {
                                                type: 'text-delta',
                                                id: 'txt-0',
                                                delta: extractedText
                                            };
                                            console.log('Data reconstruída:', data);
                                        }
                                        else {
                                            console.error('❌ Não foi possível extrair texto do JSON malformado');
                                            const anyTextMatch = jsonData.match(/"([^"]+)"/);
                                            if (anyTextMatch) {
                                                const extractedText = anyTextMatch[1];
                                                console.log('✅ Texto genérico extraído:', extractedText);
                                                data = {
                                                    type: 'text-delta',
                                                    id: 'txt-0',
                                                    delta: extractedText
                                                };
                                            }
                                            else {
                                                continue;
                                            }
                                        }
                                    }
                                    this.processStreamEvent(data, {
                                        reasoningBuffer: () => reasoningBuffer,
                                        setReasoningBuffer: (value) => {
                                            reasoningBuffer = value;
                                        },
                                        textBuffer: () => textBuffer,
                                        setTextBuffer: (value) => {
                                            textBuffer = value;
                                        },
                                        parts,
                                        setIsStreamingReasoning: (value) => {
                                            isStreamingReasoning = value;
                                        },
                                        setIsStreamingText: (value) => {
                                            isStreamingText = value;
                                        },
                                    });
                                    const stream = (0, ai_1.createUIMessageStream)({
                                        execute: ({ writer }) => {
                                            writer.write(data);
                                        },
                                    });
                                    const res2 = (0, ai_1.createUIMessageStreamResponse)({ stream });
                                    if (res2.body) {
                                        const reader = res2.body.getReader();
                                        const pump = () => __awaiter(this, void 0, void 0, function* () {
                                            const { done, value } = yield reader.read();
                                            if (done)
                                                return;
                                            if (isChatStreaming) {
                                                res === null || res === void 0 ? void 0 : res.write(value);
                                            }
                                            pump();
                                        });
                                        pump();
                                    }
                                }
                                catch (error) {
                                    this.logger.error('Erro ao processar dados do stream:', error);
                                    this.logger.error('JSON que causou erro:', jsonData);
                                    if (jsonData && typeof jsonData === 'string') {
                                        const textMatch = jsonData.match(/"text":\s*"([^"]*)"/);
                                        if (textMatch && textMatch[1]) {
                                            const extractedText = textMatch[1];
                                            textBuffer += extractedText;
                                            console.log('Texto extraído de JSON malformado:', extractedText);
                                        }
                                    }
                                }
                            }
                        }
                    }
                });
                agentVoltStream.on('error', (err) => {
                    clearTimeout(inactivityTimer);
                    this.logger.error('Erro no stream do AgentVolt:', err);
                    reject(err);
                });
                agentVoltStream.on('end', (event) => {
                    clearTimeout(inactivityTimer);
                    if (!(res === null || res === void 0 ? void 0 : res.headersSent)) {
                        if (isChatStreaming) {
                            res === null || res === void 0 ? void 0 : res.end();
                        }
                        console.log('Stream do AgentVolt finalizado', event);
                    }
                });
                agentVoltStream.on('pause', (event) => {
                    console.log('Stream do AgentVolt pausado', event);
                });
                agentVoltStream.on('resume', (event) => {
                    console.log('Stream do AgentVolt retomado', event);
                });
                agentVoltStream.on('close', (event) => {
                    console.log('Stream do AgentVolt fechado', event);
                });
            });
            return promise;
        });
    }
    processStreamEvent(event, context) {
        const { reasoningBuffer, setReasoningBuffer, textBuffer, setTextBuffer, parts, setIsStreamingReasoning, setIsStreamingText, } = context;
        switch (event.type) {
            case 'start':
                break;
            case 'start-step':
                parts.push({
                    type: 'step-start',
                    state: 'streaming',
                });
                break;
            case 'finish-step':
                parts.push({
                    type: 'step-end',
                    state: 'done',
                });
                break;
            case 'reasoning-start':
                setIsStreamingReasoning(true);
                parts.push({
                    type: 'reasoning',
                    text: '',
                    state: 'streaming',
                });
                break;
            case 'reasoning-delta':
                if (event.delta) {
                    const newReasoningBuffer = reasoningBuffer() + event.delta;
                    setReasoningBuffer(newReasoningBuffer);
                    const reasoningPart = parts.find((p) => p.type === 'reasoning' && p.state === 'streaming');
                    if (reasoningPart) {
                        reasoningPart.text = newReasoningBuffer;
                    }
                }
                break;
            case 'reasoning-end':
                setIsStreamingReasoning(false);
                const reasoningPart = parts.find((p) => p.type === 'reasoning' && p.state === 'streaming');
                if (reasoningPart) {
                    reasoningPart.state = 'done';
                    reasoningPart.text = reasoningBuffer();
                }
                break;
            case 'text-start':
                setIsStreamingText(true);
                parts.push({
                    type: 'text',
                    text: '',
                    state: 'streaming',
                });
                break;
            case 'text-delta':
                if (event.delta) {
                    const newTextBuffer = textBuffer() + event.delta;
                    setTextBuffer(newTextBuffer);
                    const textPart = parts.find((p) => p.type === 'text' && p.state === 'streaming');
                    if (textPart) {
                        textPart.text = newTextBuffer;
                    }
                }
                break;
            case 'text-end':
                setIsStreamingText(false);
                const textPart = parts.find((p) => p.type === 'text' && p.state === 'streaming');
                if (textPart) {
                    textPart.state = 'done';
                    textPart.text = textBuffer();
                }
                break;
            case 'tool-call':
                parts.push({
                    type: 'tool-call',
                    toolName: event.toolName,
                    args: event.args,
                    state: 'streaming',
                });
                break;
            case 'tool-input-start':
                parts.push({
                    type: 'tool-call',
                    toolName: event.toolName,
                    toolCallId: event.toolCallId,
                    args: {},
                    state: 'streaming',
                });
                break;
            case 'tool-input-delta':
                if (event.inputTextDelta && event.toolCallId) {
                    const toolPart = parts.find((p) => p.type === 'tool-call' &&
                        p.toolCallId === event.toolCallId &&
                        p.state === 'streaming');
                    if (toolPart) {
                        try {
                            toolPart.args = JSON.parse(event.inputTextDelta);
                        }
                        catch (_a) {
                            toolPart.inputText = event.inputTextDelta;
                        }
                    }
                }
                break;
            case 'tool-input-available':
                if (event.toolCallId && event.input) {
                    const toolPart = parts.find((p) => p.type === 'tool-call' &&
                        p.toolCallId === event.toolCallId &&
                        p.state === 'streaming');
                    if (toolPart) {
                        toolPart.args = event.input;
                        toolPart.state = 'input-available';
                    }
                }
                break;
            case 'tool-output-available':
                if (event.toolCallId && event.output) {
                    const toolPart = parts.find((p) => p.type === 'tool-call' &&
                        p.toolCallId === event.toolCallId);
                    if (toolPart) {
                        toolPart.result = event.output;
                        toolPart.state = 'output-available';
                    }
                    else {
                        parts.push({
                            type: 'tool-result',
                            toolCallId: event.toolCallId,
                            result: event.output,
                            state: 'done',
                        });
                    }
                }
                break;
            case 'tool-result':
                parts.push({
                    type: 'tool-result',
                    toolName: event.toolName,
                    result: event.result,
                    state: 'done',
                });
                break;
            case 'tool-input-error':
                const inputErrorPart = parts.find((p) => p.type === 'tool-call' &&
                    p.toolCallId === event.toolCallId);
                if (inputErrorPart) {
                    inputErrorPart.state = 'error';
                    inputErrorPart.error = event.errorText;
                }
                else {
                    parts.push({
                        type: 'tool-call',
                        toolName: event.toolName,
                        toolCallId: event.toolCallId,
                        state: 'error',
                        error: event.errorText,
                    });
                }
                break;
            case 'tool-output-error':
                const outputErrorPart = parts.find((p) => p.type === 'tool-call' &&
                    p.toolCallId === event.toolCallId);
                if (outputErrorPart) {
                    outputErrorPart.state = 'error';
                    outputErrorPart.error = event.errorText;
                }
                else {
                    parts.push({
                        type: 'tool-result',
                        toolCallId: event.toolCallId,
                        state: 'error',
                        error: event.errorText,
                    });
                }
                break;
            default:
                console.log('Evento não tratado:', event.type, event);
                if (event.content || event.text || event.delta) {
                    const content = event.content || event.text || event.delta;
                    const newTextBuffer = textBuffer() + content;
                    setTextBuffer(newTextBuffer);
                    if (event.type === 'text' ||
                        event.type === 'content' ||
                        event.type === 'text-delta') {
                        parts.push({
                            type: 'text',
                            text: content,
                            state: 'done',
                        });
                    }
                }
                break;
        }
    }
    getAgentInclude(userId) {
        return {
            model: {
                include: {
                    provider: true,
                },
            },
            workspace: {
                include: {
                    members: userId
                        ? {
                            where: { profileId: userId },
                        }
                        : true,
                },
            },
            vectorStore: {
                include: {
                    files: true,
                },
            },
            credentials: {
                include: {
                    mcpServer: true,
                },
            },
            tools: true,
        };
    }
};
exports.ChatStreamingService = ChatStreamingService;
exports.ChatStreamingService = ChatStreamingService = ChatStreamingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        token_usage_service_1.TokenUsageService,
        agent_volt_service_1.AgentVoltService,
        agno_service_1.AgnoService,
        agent_service_1.AgentService,
        thread_service_1.ThreadService,
        dialog_service_1.DialogService])
], ChatStreamingService);
//# sourceMappingURL=chat-streaming.service.js.map