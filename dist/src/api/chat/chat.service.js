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
var ChatService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatService = void 0;
const common_1 = require("@nestjs/common");
const ai_1 = require("ai");
const prisma_service_1 = require("../../prisma/prisma.service");
const agent_volt_service_1 = require("../../services/agent-volt.service");
const agno_service_1 = require("../../services/agno.service");
const token_usage_service_1 = require("../../services/token-usage.service");
let ChatService = ChatService_1 = class ChatService {
    constructor(prisma, tokenUsageService, agentVoltService, agnoService) {
        this.prisma = prisma;
        this.tokenUsageService = tokenUsageService;
        this.agentVoltService = agentVoltService;
        this.agnoService = agnoService;
        this.logger = new common_1.Logger(ChatService_1.name);
    }
    createThread(agentId, userId, title, isWidget) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e;
            try {
                this.logger.log(`📝 Criando nova thread`, {
                    agentId,
                    userId,
                    title: title || 'Nova conversa',
                });
                console.log('🔍 ChatService - Buscando agente:', { agentId, userId });
                const agent = yield this.prisma.agent.findUnique({
                    where: { id: agentId },
                    include: {
                        workspace: {
                            include: {
                                members: {
                                    where: { profileId: userId },
                                },
                            },
                        },
                    },
                });
                console.log('🔍 ChatService - Agente encontrado:', {
                    found: !!agent,
                    agentId: agent === null || agent === void 0 ? void 0 : agent.id,
                    workspaceId: agent === null || agent === void 0 ? void 0 : agent.workspaceId,
                    hasWorkspace: !!(agent === null || agent === void 0 ? void 0 : agent.workspace),
                    membersCount: ((_b = (_a = agent === null || agent === void 0 ? void 0 : agent.workspace) === null || _a === void 0 ? void 0 : _a.members) === null || _b === void 0 ? void 0 : _b.length) || 0,
                });
                if (!agent) {
                    console.error('❌ ChatService - Agente não encontrado:', agentId);
                    throw new common_1.NotFoundException('Agente não encontrado');
                }
                if (!((_d = (_c = agent.workspace) === null || _c === void 0 ? void 0 : _c.members) === null || _d === void 0 ? void 0 : _d.length)) {
                    console.error('❌ ChatService - Usuário não tem acesso ao workspace do agente:', {
                        agentId,
                        userId,
                        workspaceId: agent.workspaceId,
                        hasWorkspace: !!agent.workspace,
                    });
                    throw new common_1.NotFoundException('Usuário não tem acesso a este agente');
                }
                if (agent.status !== 'ACTIVE') {
                    throw new common_1.NotFoundException('Agente não está ativo');
                }
                const thread = yield this.prisma.thread.create({
                    data: {
                        title: title || 'Nova conversa',
                        context: JSON.stringify({
                            agentName: agent.name,
                            workspaceName: (_e = agent.workspace) === null || _e === void 0 ? void 0 : _e.name,
                        }),
                        responsable: {
                            entity: 'AGENT',
                            identifier: agentId,
                        },
                        agents: {
                            connect: {
                                id: agentId,
                            },
                        },
                        members: {
                            create: [
                                {
                                    entity: isWidget ? 'CONTACT' : 'USER',
                                    entityId: userId,
                                    status: 'ACTIVE',
                                },
                                {
                                    entity: 'AGENT',
                                    entityId: agentId,
                                    status: 'ACTIVE',
                                },
                            ],
                        },
                    },
                    include: {
                        members: true,
                        agents: true,
                    },
                });
                this.logger.log(`✅ Thread criada com sucesso: ${thread.id}`);
                const dialogs = yield this.prisma.dialog.findMany({
                    where: { threadId: thread.id },
                    orderBy: { timestamp: 'asc' },
                });
                this.logger.log(`📚 Dialogs encontrados para thread ${thread.id}:`, dialogs.length);
                return {
                    id: thread.id,
                    title: title || 'Nova conversa',
                    agentId,
                    userId,
                    responsable: thread.responsable,
                    createdAt: thread.createdAt,
                    updatedAt: thread.updatedAt,
                    dialogs,
                };
            }
            catch (error) {
                this.logger.error('❌ Erro ao criar thread:', error);
                throw error;
            }
        });
    }
    getThreads(agentId, userId, isWidget) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`📋 Buscando threads do agente`, {
                    agentId,
                    userId,
                });
                const threads = yield this.prisma.thread.findMany({
                    where: {
                        agents: {
                            some: {
                                id: agentId,
                            },
                        },
                        members: {
                            some: {
                                entity: isWidget ? 'CONTACT' : 'USER',
                                entityId: userId,
                            },
                        },
                    },
                    include: {
                        dialogs: {
                            orderBy: { createdAt: 'desc' },
                            take: 1,
                        },
                        members: true,
                    },
                    orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }],
                });
                this.logger.log(`✅ Encontradas ${threads.length} threads`);
                return threads;
            }
            catch (error) {
                this.logger.error('❌ Erro ao buscar threads:', error);
                throw error;
            }
        });
    }
    getThreadById(threadId, userId, isWidget) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                this.logger.log(`🔍 Buscando thread por ID: ${threadId}`, {
                    threadId,
                    userId,
                });
                const thread = yield this.prisma.thread.findUnique({
                    where: { id: threadId },
                    include: {
                        agents: true,
                        members: {
                            where: {
                                entity: isWidget ? 'CONTACT' : 'USER',
                                entityId: userId,
                            },
                        },
                        dialogs: {
                            orderBy: { timestamp: 'asc' },
                        },
                    },
                });
                if (!thread) {
                    this.logger.warn(`⚠️ Thread não encontrada: ${threadId}`);
                    throw new common_1.NotFoundException('Thread não encontrada');
                }
                if (!((_a = thread.members) === null || _a === void 0 ? void 0 : _a.length)) {
                    this.logger.warn(`⚠️ Usuário não tem acesso à thread: ${threadId}`);
                    throw new common_1.NotFoundException('Usuário não tem acesso a esta thread');
                }
                this.logger.log(`✅ Thread encontrada: ${thread.id} - ${thread.title}`);
                return Object.assign(Object.assign({}, thread), { responsable: thread.responsable });
            }
            catch (error) {
                this.logger.error('❌ Erro ao buscar thread por ID:', error);
                throw error;
            }
        });
    }
    getThreadDialogs(threadId, userId, isWidget) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`📚 Buscando dialogs da thread: ${threadId}`, {
                    threadId,
                    userId,
                });
                const threadAccess = yield this.prisma.thread.findFirst({
                    where: {
                        id: threadId,
                        members: {
                            some: {
                                entity: isWidget ? 'CONTACT' : 'USER',
                                entityId: userId,
                            },
                        },
                    },
                    select: { id: true },
                });
                if (!threadAccess) {
                    this.logger.warn(`⚠️ Usuário não tem acesso à thread: ${threadId}`);
                    throw new common_1.NotFoundException('Usuário não tem acesso a esta thread');
                }
                const dialogs = yield this.prisma.dialog.findMany({
                    where: { threadId },
                    orderBy: { createdAt: 'asc' },
                });
                this.logger.log(`✅ Encontrados ${dialogs.length} dialogs na thread: ${threadId}`);
                return dialogs;
            }
            catch (error) {
                this.logger.error('❌ Erro ao buscar dialogs da thread:', error);
                throw error;
            }
        });
    }
    streamChatResponse(message, agentId, userId, res, threadId, isWidget) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h;
            try {
                this.logger.log(`🚀 Iniciando stream do chat`, {
                    agentId,
                    userId,
                    messageLength: message.length,
                });
                const agent = yield this.prisma.agent.findUnique({
                    where: { id: agentId },
                    include: {
                        model: {
                            include: {
                                provider: true,
                            },
                        },
                        workspace: {
                            include: {
                                members: {
                                    where: { profileId: userId },
                                },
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
                        subagents: true,
                    },
                });
                if (!agent) {
                    throw new common_1.NotFoundException('Agente não encontrado');
                }
                if (!isWidget && !((_b = (_a = agent.workspace) === null || _a === void 0 ? void 0 : _a.members) === null || _b === void 0 ? void 0 : _b.length)) {
                    throw new common_1.NotFoundException('Usuário não tem acesso a este agente');
                }
                if (agent.status !== 'ACTIVE') {
                    throw new common_1.NotFoundException('Agente não está ativo');
                }
                this.logger.log(`✅ Agente validado`, {
                    agentName: agent.name,
                    framework: agent.framework,
                    modelName: ((_c = agent.model) === null || _c === void 0 ? void 0 : _c.name) || 'N/A',
                    workspaceName: ((_d = agent.workspace) === null || _d === void 0 ? void 0 : _d.name) || 'N/A',
                });
                let thread;
                if (threadId) {
                    thread = yield this.prisma.thread.findFirst({
                        where: {
                            id: threadId,
                            status: 'ACTIVE',
                            members: {
                                some: {
                                    entity: isWidget ? 'CONTACT' : 'USER',
                                    entityId: userId,
                                    status: 'ACTIVE',
                                },
                            },
                        },
                        include: {
                            agents: true,
                            members: true,
                        },
                    });
                    if (!thread) {
                        throw new common_1.NotFoundException('Thread não encontrada ou sem acesso');
                    }
                    const isAgentInThread = thread.agents.some((agent) => agent.id === agentId);
                    if (!isAgentInThread) {
                        this.logger.log(`🔄 Agente ${agentId} não está na thread ${threadId}, adicionando...`);
                        yield this.prisma.thread.update({
                            where: { id: threadId },
                            data: {
                                agents: {
                                    connect: {
                                        id: agentId,
                                    },
                                },
                                members: {
                                    create: {
                                        entity: 'AGENT',
                                        entityId: agentId,
                                        status: 'ACTIVE',
                                    },
                                },
                            },
                        });
                        this.logger.log(`✅ Agente ${agentId} adicionado à thread ${threadId}`);
                    }
                }
                else {
                    thread = yield this.prisma.thread.findFirst({
                        where: {
                            agents: {
                                some: {
                                    id: agentId,
                                },
                            },
                            AND: [
                                {
                                    members: {
                                        some: {
                                            entity: isWidget ? 'CONTACT' : 'USER',
                                            entityId: userId,
                                            status: 'ACTIVE',
                                        },
                                    },
                                },
                                {
                                    members: {
                                        some: {
                                            entity: 'AGENT',
                                            entityId: agentId,
                                            status: 'ACTIVE',
                                        },
                                    },
                                },
                            ],
                            status: 'ACTIVE',
                        },
                        orderBy: {
                            updatedAt: 'desc',
                        },
                    });
                    if (!thread) {
                        thread = yield this.prisma.thread.create({
                            data: {
                                context: JSON.stringify({
                                    agentName: agent.name,
                                    workspaceName: (_e = agent.workspace) === null || _e === void 0 ? void 0 : _e.name,
                                }),
                                agents: {
                                    connect: {
                                        id: agentId,
                                    },
                                },
                                members: {
                                    create: [
                                        {
                                            entity: isWidget ? 'CONTACT' : 'USER',
                                            entityId: userId,
                                            status: 'ACTIVE',
                                        },
                                        {
                                            entity: 'AGENT',
                                            entityId: agentId,
                                            status: 'ACTIVE',
                                        },
                                    ],
                                },
                            },
                        });
                        this.logger.log(`📝 Nova thread criada: ${thread.id}`);
                    }
                    else {
                        this.logger.log(`📝 Thread existente encontrada: ${thread.id}`);
                    }
                }
                const user = yield this.prisma.profile.findUnique({
                    where: { id: userId },
                    select: { name: true },
                });
                const userDialog = yield this.prisma.dialog.create({
                    data: {
                        threadId: thread.id,
                        sender: {
                            entity: isWidget ? 'CONTACT' : 'USER',
                            identifier: userId,
                            name: (user === null || user === void 0 ? void 0 : user.name) || 'Usuário',
                            app: 'WEB_CHAT',
                        },
                        destination: {
                            entity: 'AGENT',
                            identifier: agentId,
                            name: agent.name,
                            app: 'AGENT',
                        },
                        content: {
                            type: 'TEXT',
                            payload: {
                                text: message,
                            },
                        },
                        metadata: {
                            userId,
                            agentId,
                            timestamp: new Date().toISOString(),
                        },
                        timestamp: new Date(),
                    },
                });
                this.logger.log(`💬 Mensagem do usuário salva: ${userDialog.id}`);
                let agentResponse;
                switch (agent.framework) {
                    case 'VOLTAGENT':
                        agentResponse = yield this.streamWithAgentVolt(agent, message, userId, thread.id, res);
                        break;
                    case 'AGNO':
                    default:
                        agentResponse = yield this.streamWithAgno(agent, message, userId, thread.id, res);
                        break;
                }
                console.log(agentResponse, 'AGENT RESPONSE');
                let agentDialog = null;
                this.logger.log(`🤖 Resposta do agente processada (salva pelo ChatStreamingService)`);
                const model = ((_f = agent.model) === null || _f === void 0 ? void 0 : _f.slug) || 'unknown';
                const provider = ((_h = (_g = agent.model) === null || _g === void 0 ? void 0 : _g.provider) === null || _h === void 0 ? void 0 : _h.slug) || 'unknown';
                const inputTokens = 25;
                const outputTokens = 25;
                try {
                    yield this.tokenUsageService.recordTokenUsage({
                        workspaceId: agent.workspaceId,
                        userId,
                        agentId,
                        threadId: thread.id,
                        dialogId: agentDialog.id,
                        inputTokens,
                        outputTokens,
                        model,
                        provider,
                        metadata: {
                            userMessage: message.substring(0, 100) + '...',
                            agentResponse: agentResponse.substring(0, 100) + '...',
                            timestamp: new Date().toISOString(),
                        },
                    });
                }
                catch (tokenError) {
                    this.logger.error('❌ Erro ao registrar tokens:', tokenError);
                }
                yield this.prisma.thread.update({
                    where: { id: thread.id },
                    data: {
                        updatedAt: new Date(),
                    },
                });
                this.logger.log(`✅ Stream finalizado`, { threadId: thread.id });
            }
            catch (error) {
                this.logger.error('❌ Erro no stream do chat:', error);
                throw error;
            }
        });
    }
    getChatHistory(agentId, userId, threadId, isWidget) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`📚 Buscando histórico do chat`, {
                    agentId,
                    userId,
                    threadId,
                });
                const whereClause = {
                    agents: {
                        some: {
                            id: agentId,
                        },
                    },
                    members: {
                        some: {
                            entity: isWidget ? 'CONTACT' : 'USER',
                            entityId: userId,
                        },
                    },
                };
                if (threadId) {
                    whereClause.id = threadId;
                }
                const threads = yield this.prisma.thread.findMany({
                    where: whereClause,
                    include: {
                        dialogs: {
                            orderBy: {
                                createdAt: 'asc',
                            },
                        },
                    },
                    orderBy: {
                        updatedAt: 'desc',
                    },
                });
                return threads;
            }
            catch (error) {
                this.logger.error('❌ Erro ao buscar histórico:', error);
                throw error;
            }
        });
    }
    clearChatHistory(agentId, userId, isWidget) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🗑️ Limpando histórico do chat`, { agentId, userId });
                const threads = yield this.prisma.thread.findMany({
                    where: {
                        agents: {
                            some: {
                                id: agentId,
                            },
                        },
                        members: {
                            some: {
                                entity: isWidget ? 'CONTACT' : 'USER',
                                entityId: userId,
                            },
                        },
                    },
                    select: {
                        id: true,
                    },
                });
                const threadIds = threads.map((t) => t.id);
                yield this.prisma.dialog.deleteMany({
                    where: {
                        threadId: {
                            in: threadIds,
                        },
                    },
                });
                yield this.prisma.thread.deleteMany({
                    where: {
                        id: {
                            in: threadIds,
                        },
                    },
                });
                this.logger.log(`✅ Histórico limpo com sucesso`);
            }
            catch (error) {
                this.logger.error('❌ Erro ao limpar histórico:', error);
                throw error;
            }
        });
    }
    streamWithAgentVolt(agent, message, userId, threadId, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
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
                const agentVoltStream = yield this.agentVoltService.streamWithAgentVolt(agent.id, message, userId, threadId, agent, {
                    contextLimit: 10,
                    temperature: 0.7,
                    maxTokens: 1000,
                });
                const stream = (0, ai_1.createUIMessageStream)({
                    execute: ({ writer }) => {
                        writer.write({ type: 'start' });
                        const nodeStream = agentVoltStream;
                        let fullResponse = '';
                        let buffer = '';
                        nodeStream.on('data', (chunk) => {
                            const chunkStr = chunk.toString();
                            buffer += chunkStr;
                            const lines = buffer.split('\n');
                            buffer = lines.pop() || '';
                            for (const line of lines) {
                                if (line.trim()) {
                                    if (line.startsWith('data: ')) {
                                        try {
                                            const jsonData = line.slice(6);
                                            const data = JSON.parse(jsonData);
                                            let structuredData = {
                                                type: data.type,
                                            };
                                            if (data.type === 'text-delta' && data.text) {
                                                structuredData.text = data.text;
                                            }
                                            else if (data.type === 'content' && data.content) {
                                                structuredData.text = data.content;
                                            }
                                            else if (data.type === 'reasoning' && data.reasoning) {
                                                structuredData.text = data.reasoning;
                                            }
                                            else if (data.type === 'tool-call') {
                                                structuredData.toolName = data.toolName;
                                                structuredData.args = data.args;
                                                structuredData.result = data.result;
                                            }
                                            else {
                                                structuredData = Object.assign(Object.assign({}, structuredData), data);
                                            }
                                            console.log(structuredData, 'structuredData');
                                            writer.write(structuredData);
                                        }
                                        catch (error) {
                                            fullResponse += line;
                                            writer.write({
                                                type: 'text-delta',
                                                delta: line + '\n',
                                                id: `delta-${Date.now()}-${Math.random()}`,
                                            });
                                        }
                                    }
                                    else {
                                        fullResponse += line;
                                        writer.write({
                                            type: 'text-delta',
                                            delta: line + '\n',
                                            id: `delta-${Date.now()}-${Math.random()}`,
                                        });
                                    }
                                }
                            }
                        });
                        nodeStream.on('end', () => {
                            if (buffer.trim()) {
                                if (buffer.startsWith('data: ')) {
                                    try {
                                        const jsonData = buffer.slice(6);
                                        const data = JSON.parse(jsonData);
                                        if (data.type === 'text-delta' && data.text) {
                                            fullResponse += data.text;
                                            writer.write({
                                                type: 'text-delta',
                                                delta: data.text,
                                                id: `delta-${Date.now()}-${Math.random()}`,
                                            });
                                        }
                                        else if (data.type === 'content' && data.content) {
                                            fullResponse += data.content;
                                            writer.write({
                                                type: 'text-delta',
                                                delta: data.content,
                                                id: `delta-${Date.now()}-${Math.random()}`,
                                            });
                                        }
                                        else {
                                            writer.write({
                                                type: 'data-custom',
                                                data: data,
                                            });
                                        }
                                    }
                                    catch (_a) {
                                        fullResponse += buffer;
                                        writer.write({
                                            type: 'text-delta',
                                            delta: buffer,
                                            id: `delta-${Date.now()}-${Math.random()}`,
                                        });
                                    }
                                }
                                else {
                                    fullResponse += buffer;
                                    writer.write({
                                        type: 'text-delta',
                                        delta: buffer,
                                        id: `delta-${Date.now()}-${Math.random()}`,
                                    });
                                }
                            }
                            writer.write({ type: 'finish' });
                        });
                        nodeStream.on('error', (error) => {
                            writer.write({
                                type: 'error',
                                errorText: error instanceof Error ? error.message : String(error),
                            });
                        });
                    },
                });
                (0, ai_1.pipeUIMessageStreamToResponse)({ stream, response: res });
                return new Promise((resolve, reject) => {
                    const nodeStream = agentVoltStream;
                    let fullResponse = '';
                    nodeStream.on('data', (chunk) => {
                        const chunkStr = chunk.toString();
                        const lines = chunkStr.split('\n');
                        for (const line of lines) {
                            if (line.trim() && line.startsWith('data: ')) {
                                try {
                                    const jsonData = line.slice(6);
                                    const data = JSON.parse(jsonData);
                                    if (data.type === 'text-delta' && data.text) {
                                        fullResponse += data.text;
                                    }
                                    else if (data.type === 'content' && data.content) {
                                        fullResponse += data.content;
                                    }
                                }
                                catch (_a) {
                                }
                            }
                        }
                    });
                    nodeStream.on('end', () => {
                        resolve(fullResponse || 'Resposta vazia do AgentVolt');
                    });
                    nodeStream.on('error', (error) => {
                        reject(error);
                    });
                });
            }
            catch (error) {
                this.logger.error(`❌ Erro no stream com AgentVolt:`, error);
                throw error;
            }
        });
    }
    streamWithAgno(agent, message, userId, threadId, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
            try {
                this.logger.log(`🚀 Iniciando stream com Agno para agente ${agent.slug}`);
                const appSettings = (_b = (_a = agent.model) === null || _a === void 0 ? void 0 : _a.provider) === null || _b === void 0 ? void 0 : _b.settings;
                if (!(appSettings === null || appSettings === void 0 ? void 0 : appSettings.apiKey)) {
                    throw new common_1.NotFoundException('Modelo do agente não está configurado');
                }
                const base_url = ((_e = (_d = (_c = agent.model) === null || _c === void 0 ? void 0 : _c.provider) === null || _d === void 0 ? void 0 : _d.settings) === null || _e === void 0 ? void 0 : _e.base_url) || null;
                const agnoPayload = {
                    session_id: threadId,
                    sender: {
                        entity: 'USER',
                        identifier: userId,
                        app: 'web-chat',
                    },
                    destination: {
                        entity: 'AGENT',
                        identifier: agent.id,
                        app: 'agent',
                    },
                    content: {
                        type: 'text',
                        payload: {
                            text: message,
                        },
                    },
                    metadata: {
                        agentId: agent.id,
                        agentSlug: agent.slug,
                        userId,
                        threadId,
                        timestamp: new Date().toISOString(),
                    },
                    timestamp: new Date().toISOString(),
                    agent: Object.assign(Object.assign(Object.assign({ id: agent.id, slug: agent.slug, name: agent.name, instructions: agent.instructions, currentModelId: agent.modelId, workspaceId: agent.workspaceId, provider: ((_g = (_f = agent.model) === null || _f === void 0 ? void 0 : _f.provider) === null || _g === void 0 ? void 0 : _g.slug) === 'zai'
                            ? 'zai'
                            : ((_j = (_h = agent.model) === null || _h === void 0 ? void 0 : _h.provider) === null || _j === void 0 ? void 0 : _j.slug) || 'zai', model: ((_k = agent.model) === null || _k === void 0 ? void 0 : _k.slug) || '', api_key: (appSettings === null || appSettings === void 0 ? void 0 : appSettings.apiKey) || '', base_url: base_url || null }, (agent.vectorStoreId && {
                        vectorStoreId: agent.vectorStoreId,
                    })), (agent.credentials && {
                        credentials: agent.credentials,
                    })), { mcpServersJson: agent.mcpServersJson }),
                };
                const agnoResult = yield this.agnoService.streamWithAgno(message, agent.id, userId, threadId, agnoPayload.agent);
                const agentResponse = ((_m = (_l = agnoResult.content) === null || _l === void 0 ? void 0 : _l.payload) === null || _m === void 0 ? void 0 : _m.text) ||
                    'Erro ao processar resposta do agente';
                const stream = (0, ai_1.createUIMessageStream)({
                    execute: ({ writer }) => {
                        writer.write({ type: 'start' });
                        const words = agentResponse.split(' ');
                        for (let i = 0; i < words.length; i++) {
                            const word = words[i];
                            const isLastWord = i === words.length - 1;
                            const content = word + (isLastWord ? '' : ' ');
                            writer.write({
                                type: 'text-delta',
                                delta: content,
                                id: `delta-${Date.now()}-${Math.random()}`,
                            });
                            setTimeout(() => { }, 50);
                        }
                        writer.write({ type: 'finish' });
                    },
                });
                (0, ai_1.pipeUIMessageStreamToResponse)({ stream, response: res });
                return agentResponse;
            }
            catch (error) {
                this.logger.error(`❌ Erro no stream com Agno:`, error);
                throw error;
            }
        });
    }
};
exports.ChatService = ChatService;
exports.ChatService = ChatService = ChatService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        token_usage_service_1.TokenUsageService,
        agent_volt_service_1.AgentVoltService,
        agno_service_1.AgnoService])
], ChatService);
//# sourceMappingURL=chat.service.js.map