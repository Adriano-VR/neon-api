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
var InternalWebhookService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.InternalWebhookService = void 0;
const common_1 = require("@nestjs/common");
const contact_service_1 = require("../../../../contact/contact.service");
const credential_service_1 = require("../../../../credential/credential.service");
const dialog_service_1 = require("../../../../dialog/dialog.service");
const thread_service_1 = require("../../../../thread/thread.service");
const thread_member_service_1 = require("../../../../thread_member/thread-member.service");
const agent_volt_service_1 = require("../../../../../services/agent-volt.service");
const contact_processing_service_1 = require("../../../../../services/contact-processing.service");
const local_queue_service_1 = require("../../../../../services/local-queue.service");
const websocket_service_1 = require("../../../../../websocket/websocket.service");
const wuzapi_chat_service_1 = require("../chat/wuzapi-chat.service");
const wuzapi_user_service_1 = require("../user/wuzapi-user.service");
const whatsapp_number_utils_1 = require("../utils/whatsapp-number.utils");
const internal_webhook_connected_event_service_1 = require("./services/internal-webhook-connected-event.service");
const colors = {
    blue: '\x1b[34m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    red: '\x1b[31m',
    reset: '\x1b[0m',
    bold: '\x1b[1m'
};
const MESSAGE_AGE_LIMIT_MS = 10000;
let InternalWebhookService = InternalWebhookService_1 = class InternalWebhookService {
    constructor(threadService, contactService, dialogService, credentialService, threadMemberService, wuzapiUserService, wuzapiChatService, agentVoltService, contactProcessingService, localQueueService, internalWebhookConnectedEventService, webSocketService) {
        this.threadService = threadService;
        this.contactService = contactService;
        this.dialogService = dialogService;
        this.credentialService = credentialService;
        this.threadMemberService = threadMemberService;
        this.wuzapiUserService = wuzapiUserService;
        this.wuzapiChatService = wuzapiChatService;
        this.agentVoltService = agentVoltService;
        this.contactProcessingService = contactProcessingService;
        this.localQueueService = localQueueService;
        this.internalWebhookConnectedEventService = internalWebhookConnectedEventService;
        this.webSocketService = webSocketService;
        this.logger = new common_1.Logger(InternalWebhookService_1.name);
    }
    logEvent(eventData) {
        switch (eventData.type) {
            case 'Message':
                break;
            case 'Connected':
                this.internalWebhookConnectedEventService.handleConnected(eventData);
                break;
            default:
                break;
        }
    }
    processPushName(pushName, verifiedName) {
        var _a;
        if (!pushName) {
            return '';
        }
        const parsedNumber = parseInt(pushName, 10);
        if (!isNaN(parsedNumber) && /^\d+$/.test(pushName)) {
            if ((_a = verifiedName === null || verifiedName === void 0 ? void 0 : verifiedName.Details) === null || _a === void 0 ? void 0 : _a.verifiedName) {
                return verifiedName.Details.verifiedName;
            }
            return pushName;
        }
        return pushName;
    }
    parseWuzapiTimestamp(wuzapiTimestamp) {
        if (!wuzapiTimestamp) {
            this.logger.debug('Timestamp não fornecido, usando timestamp atual');
            return Date.now();
        }
        try {
            const numericTimestamp = Number(wuzapiTimestamp);
            if (!isNaN(numericTimestamp)) {
                if (numericTimestamp < 10000000000) {
                    const unixMs = numericTimestamp * 1000;
                    this.logger.debug(`Timestamp convertido de segundos para ms: ${wuzapiTimestamp} → ${unixMs}`);
                    return unixMs;
                }
                this.logger.debug(`Timestamp já em ms: ${numericTimestamp}`);
                return numericTimestamp;
            }
            const parsedDate = new Date(wuzapiTimestamp);
            if (!isNaN(parsedDate.getTime())) {
                const unixMs = parsedDate.getTime();
                this.logger.debug(`Timestamp ISO convertido para Unix: ${wuzapiTimestamp} → ${unixMs}`);
                return unixMs;
            }
            this.logger.warn(`Timestamp inválido: ${wuzapiTimestamp}, usando timestamp atual`);
            return Date.now();
        }
        catch (error) {
            this.logger.error(`Erro ao converter timestamp ${wuzapiTimestamp}:`, error);
            return Date.now();
        }
    }
    isRecentMessage(timestamp) {
        try {
            const messageDate = new Date(timestamp);
            const now = new Date();
            const diffInMs = now.getTime() - messageDate.getTime();
            const isRecent = diffInMs <= MESSAGE_AGE_LIMIT_MS;
            if (!isRecent) {
                const diffInSeconds = (diffInMs / 1000).toFixed(2);
                const limitInSeconds = (MESSAGE_AGE_LIMIT_MS / 1000).toFixed(2);
                this.logger.log(`Mensagem antiga ignorada. Diferença: ${diffInSeconds}s (limite: ${limitInSeconds}s). Timestamp: ${timestamp}`);
            }
            return isRecent;
        }
        catch (error) {
            this.logger.error('Erro ao verificar timestamp da mensagem:', error);
            return false;
        }
    }
    handleMessage(eventData) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            let message = this.mapMessageContent({
                type: eventData.event.Info.Type,
                message: eventData.event.Message,
            });
            if (eventData.event.Info.Type === 'media') {
                const mediaMessage = yield this.processMediaMessage(eventData);
                if (mediaMessage) {
                    message = mediaMessage;
                }
            }
            if (message.type === 'PAYMENT' || message.type === 'INTERACTIVE') {
                const interactiveMessage = yield this.processInteractiveMessage(eventData, message);
                if (interactiveMessage) {
                    message = interactiveMessage;
                }
            }
            const usableData = {
                sender: (0, whatsapp_number_utils_1.sanitizeWhatsAppNumber)(eventData.event.Info.Sender),
                destination: (0, whatsapp_number_utils_1.sanitizeWhatsAppNumber)(eventData.event.Info.Chat),
                pushName: this.processPushName(eventData.event.Info.PushName, eventData.event.Info.VerifiedName),
                message: message,
                timestamp: eventData.event.Info.Timestamp,
                type: eventData.event.Info.Type,
                isGroup: eventData.event.Info.IsGroup,
                isFromMe: eventData.event.Info.IsFromMe,
                isDirectToMe: !eventData.event.Info.IsFromMe && !eventData.event.Info.IsGroup,
                isStatus: (0, whatsapp_number_utils_1.sanitizeWhatsAppNumber)(eventData.event.Info.Chat) ==
                    'status@broadcast',
                platformIdentifierToken: eventData.token,
            };
            if (usableData.isStatus) {
                this.logger.log('Evento de status recebido:', JSON.stringify(eventData, null, 2));
                return;
            }
            if (usableData.sender.includes('@newsletter')) {
                this.logger.log('Evento de newsletter recebido:', JSON.stringify(eventData, null, 2));
                return;
            }
            const credential = yield this.credentialService.findByWuzapiToken(eventData.token);
            console.log('Agente da Credencial:', (_a = credential === null || credential === void 0 ? void 0 : credential.agent) === null || _a === void 0 ? void 0 : _a.id);
            if (!credential) {
                this.logger.error('Credencial não encontrada para o token:', eventData.token);
                return;
            }
            if (!((_b = credential.workspace) === null || _b === void 0 ? void 0 : _b.id)) {
                this.logger.error('Workspace não encontrado para a credencial:', eventData.token);
                return;
            }
            if (usableData.isDirectToMe) {
                yield this.onReceiveInboundMessage({
                    usableData,
                    event: eventData,
                    credential: credential,
                });
            }
            if (usableData.isFromMe) {
                yield this.onReceiveOutboundMessage({
                    usableData,
                    credential: credential,
                });
            }
            this.logger.log('Evento de mensagem recebido:', JSON.stringify(usableData, null, 2));
        });
    }
    onReceiveInboundMessage(_a) {
        return __awaiter(this, arguments, void 0, function* ({ usableData, event, credential, }) {
            var _b, _c, _d, _e, _f, _g, _h, _j, _k;
            if (!((_b = credential.workspace) === null || _b === void 0 ? void 0 : _b.id)) {
                this.logger.error('Workspace não encontrado para a credencial:', event.token);
                return;
            }
            let contact = yield this.contactProcessingService.getExistingContact(usableData.sender, credential.workspace.id);
            let thread;
            if (!contact) {
                this.logger.debug(`Processando criação de contato via fila: ${usableData.sender}`);
                try {
                    const avatar = yield this.getUserAvatar({
                        whatsappNumber: usableData.sender,
                        token: usableData.platformIdentifierToken,
                    });
                    const responsable = this.getResponsable(credential);
                    const messageTimestamp = this.parseWuzapiTimestamp((_d = (_c = event.event) === null || _c === void 0 ? void 0 : _c.Info) === null || _d === void 0 ? void 0 : _d.Timestamp);
                    const creationResult = yield this.contactProcessingService.processContactCreation({
                        whatsappNumber: usableData.sender,
                        pushName: usableData.pushName,
                        workspaceId: credential.workspace.id,
                        avatar: avatar || undefined,
                        messageId: ((_f = (_e = event.event) === null || _e === void 0 ? void 0 : _e.Info) === null || _f === void 0 ? void 0 : _f.ID) || `${Date.now()}-${Math.random()}`,
                        timestamp: messageTimestamp,
                        threadData: {
                            context: usableData.message,
                            responsable: responsable,
                        },
                    });
                    contact = creationResult.contact;
                    thread = creationResult.thread;
                    this.logger.debug(`Contato e thread criados com sucesso: ${contact.id}, ${thread === null || thread === void 0 ? void 0 : thread.id}`);
                    this.logger.log(`🎯 MENSAGEM PROCESSADA: ID=${(_h = (_g = event.event) === null || _g === void 0 ? void 0 : _g.Info) === null || _h === void 0 ? void 0 : _h.ID}, Timestamp=${messageTimestamp}, Contato=${contact.id}`);
                }
                catch (error) {
                    this.logger.error(`Erro ao processar criação de contato para ${usableData.sender}:`, error);
                    contact = yield this.contactProcessingService.getExistingContact(usableData.sender, credential.workspace.id);
                    if (!contact) {
                        this.logger.error(`Falha crítica: não foi possível criar nem encontrar contato para ${usableData.sender}`);
                        return;
                    }
                }
            }
            if (!thread) {
                const contactThreadMember = yield this.threadMemberService.findByEntity('CONTACT', contact.id);
                if (contactThreadMember.length == 0) {
                    this.logger.warn(`Contato ${contact.id} não possui threadMember`);
                    return;
                }
                thread = yield this.threadService.findOne(contactThreadMember[0].thread.id);
                if (!thread) {
                    this.logger.warn(`Thread não encontrada para contato ${contact.id}`);
                    return;
                }
            }
            const data = this.mountDialogData({
                contact: contact,
                event: event,
                usableData: usableData,
            });
            const dialog = yield this.createDialog({
                threadId: thread.id,
                content: data.content,
                sender: data.sender,
                destination: data.destination,
                metadata: data.metadata,
                event: event,
            });
            yield this.emitNewMessageWebSocket(thread.id, dialog, contact);
            console.log(`${colors.blue} Verificando se a mensagem deve ser redirecionada para o agente...`);
            yield this.maybeRedirectToAgent({
                thread,
                credential,
                usableData,
                contact,
            });
            this.logger.debug(`Mensagem processada com sucesso para contato ${contact.id} na thread ${thread === null || thread === void 0 ? void 0 : thread.id}`);
            this.logger.log(`🏁 MENSAGEM FINALIZADA: ID=${(_k = (_j = event.event) === null || _j === void 0 ? void 0 : _j.Info) === null || _k === void 0 ? void 0 : _k.ID}, Contato=${contact.id}, Thread=${thread === null || thread === void 0 ? void 0 : thread.id}`);
        });
    }
    getQueueDebugInfo() {
        return {
            timestamp: new Date().toISOString(),
            queueStats: this.contactProcessingService.getDetailedStats(),
            localQueueStatus: this.localQueueService.getQueueStatus(),
            localQueueStats: this.localQueueService.getQueueStats()
        };
    }
    getResponsable(crendential) {
        const { agent } = crendential;
        console.log(`${colors.yellow} Gerando responsable da Thread...`);
        console.log(agent === null || agent === void 0 ? void 0 : agent.status);
        if ((agent === null || agent === void 0 ? void 0 : agent.status) === 'ACTIVE') {
            return {
                entity: 'AGENT',
                identifier: agent.id,
                app: 'WHATSAPP_WEB',
                name: agent.name,
            };
        }
        return {
            entity: 'USER',
            identifier: '',
            app: 'WHATSAPP_WEB',
            name: '',
        };
    }
    onReceiveOutboundMessage(_a) {
        return __awaiter(this, arguments, void 0, function* ({ usableData, credential, }) { });
    }
    getContact(whatsappNumber, workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!workspaceId) {
                return this.contactService.findByPhone(whatsappNumber, '');
            }
            return this.contactService.findByPhone(whatsappNumber, workspaceId);
        });
    }
    createDialog(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const dialog = yield this.dialogService.create({
                threadId: data.threadId,
                content: data.content,
                sender: data.sender,
                destination: data.destination,
                metadata: data.metadata,
            });
            return dialog;
        });
    }
    emitNewMessageWebSocket(threadId, dialog, contact) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log(`${colors.yellow} Emitindo evento WebSocket para thread ${threadId}: nova mensagem`);
                yield this.webSocketService.emitThreadUpdate(threadId, 'new_message', {
                    dialog: Object.assign(Object.assign({}, dialog), { timestamp: dialog.timestamp ? new Date(dialog.timestamp) : new Date() }),
                    contact: {
                        id: contact.id,
                        name: contact.name,
                        phone: contact.phone,
                        photoUrl: contact.photoUrl,
                    },
                    threadId: threadId,
                });
                this.logger.log(`📡 Evento WebSocket emitido para thread ${threadId}: nova mensagem`);
            }
            catch (error) {
                this.logger.error(`Erro ao emitir evento WebSocket para thread ${threadId}:`, error);
            }
        });
    }
    getUserAvatar(_a) {
        return __awaiter(this, arguments, void 0, function* ({ whatsappNumber, token, }) {
            try {
                const avatar = yield this.wuzapiUserService.getUserAvatar(token, {
                    Phone: whatsappNumber,
                    Preview: true,
                });
                return avatar.data.url;
            }
            catch (error) {
                this.logger.error('Erro ao obter avatar do usuário:', error);
                return undefined;
            }
        });
    }
    mapMessageContent({ type, message, }) {
        var _a, _b, _c;
        switch (type) {
            case 'text':
                const textMessage = message;
                if (textMessage.interactiveMessage) {
                    const interactive = textMessage.interactiveMessage;
                    const buttons = ((_b = (_a = interactive.InteractiveMessage) === null || _a === void 0 ? void 0 : _a.NativeFlowMessage) === null || _b === void 0 ? void 0 : _b.buttons) || [];
                    const paymentButton = buttons.find((btn) => btn.name === 'payment_info');
                    if (paymentButton) {
                        return {
                            type: 'PAYMENT',
                            payload: {
                                interactiveType: 'payment_info',
                                buttonParamsJSON: paymentButton.buttonParamsJSON,
                                buttons: buttons,
                            },
                        };
                    }
                    return {
                        type: 'INTERACTIVE',
                        payload: {
                            interactiveType: 'unknown',
                            buttons: buttons,
                        },
                    };
                }
                return {
                    type: 'TEXT',
                    payload: {
                        text: textMessage.conversation || ((_c = textMessage.extendedTextMessage) === null || _c === void 0 ? void 0 : _c.text),
                    },
                };
            case 'media':
                const mediaMessage = message;
                if (mediaMessage.audioMessage) {
                    return {
                        type: 'AUDIO',
                        payload: {
                            mediaType: 'audio',
                            mimetype: mediaMessage.audioMessage.mimetype,
                            fileSize: mediaMessage.audioMessage.fileLength,
                        },
                    };
                }
                else if (mediaMessage.videoMessage) {
                    return {
                        type: 'VIDEO',
                        payload: {
                            mediaType: 'video',
                            mimetype: mediaMessage.videoMessage.mimetype,
                            fileSize: mediaMessage.videoMessage.fileLength,
                        },
                    };
                }
                else if (mediaMessage.imageMessage) {
                    return {
                        type: 'IMAGE',
                        payload: {
                            mediaType: 'image',
                            mimetype: mediaMessage.imageMessage.mimetype,
                            fileSize: mediaMessage.imageMessage.fileLength,
                        },
                    };
                }
                else if (mediaMessage.documentMessage) {
                    return {
                        type: 'DOCUMENT',
                        payload: {
                            mediaType: 'document',
                            mimetype: mediaMessage.documentMessage.mimetype,
                            fileSize: mediaMessage.documentMessage.fileLength,
                            fileName: mediaMessage.documentMessage.fileName,
                        },
                    };
                }
                else if (mediaMessage.locationMessage) {
                    return {
                        type: 'LOCATION',
                        payload: {
                            mediaType: 'location',
                            latitude: mediaMessage.locationMessage.degreesLatitude,
                            longitude: mediaMessage.locationMessage.degreesLongitude,
                            thumbnail: mediaMessage.locationMessage.JPEGThumbnail,
                        },
                    };
                }
                else if (mediaMessage.contactMessage) {
                    return {
                        type: 'CONTACT',
                        payload: {
                            mediaType: 'contact',
                            vcard: mediaMessage.contactMessage.vcard,
                            displayName: mediaMessage.contactMessage.displayName,
                            contactJid: mediaMessage.contactMessage.contactJid,
                        },
                    };
                }
                else {
                    const fallbackMediaMessage = message;
                    if (fallbackMediaMessage.stickerMessage) {
                        return {
                            type: 'STICKER',
                            payload: {
                                mediaType: 'sticker',
                                media: fallbackMediaMessage.stickerMessage.URL,
                                mimetype: fallbackMediaMessage.stickerMessage.mimetype || 'image/webp',
                                fileSize: fallbackMediaMessage.stickerMessage.fileLength || 0,
                            },
                        };
                    }
                    return {
                        type: 'MEDIA',
                        payload: {
                            media: null,
                        },
                    };
                }
            default:
                return {
                    type: 'NOT_SUPPORTED',
                    payload: {
                        message: message,
                    },
                };
        }
    }
    mountDialogData(data) {
        return {
            sender: {
                entity: 'CONTACT',
                identifier: data.contact.id,
                app: 'WHATSAPP_WEB',
            },
            destination: {
                entity: 'USER',
                identifier: data.contact.id,
                app: 'WHATSAPP_WEB',
            },
            content: data.usableData.message,
            metadata: Object.assign({}, data.event),
            timestamp: data.usableData.timestamp,
        };
    }
    sendMessageToAgent(data) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`🤖 Iniciando envio de mensagem do agente ${data.agent.name} para contato ${data.contact.phone}`);
                if (!data.contact.phone) {
                    throw new Error('Contato não possui telefone');
                }
                let responseAgent = null;
                let responseAgentText;
                try {
                    this.logger.log(`🧠 Chamando AgentVolt para processar mensagem: "${data.inputAgentText}"`);
                    responseAgent = yield this.agentVoltService.voltAgentAgentText('dynamic-agent', data.inputAgentText, data.contact.id, data.thread.id, data.agent, {
                        contextLimit: 10,
                        temperature: 0.7,
                        maxTokens: 1000,
                    });
                    responseAgentText = responseAgent.data.text;
                    this.logger.log(`✅ AgentVolt respondeu: "${responseAgentText.substring(0, 100)}..."`);
                }
                catch (agentError) {
                    this.logger.error(`❌ Erro no AgentVolt: ${agentError.message}`);
                    if (agentError.message.includes('Timeout') ||
                        agentError.message.includes('conectividade')) {
                        responseAgentText = `Olá! 😊 Como posso te ajudar hoje? Sou um assistente inteligente que pode te auxiliar com diversas tarefas, incluindo:

- Consultar informações do tempo
- Gerenciar usuários e sessões do WhatsApp
- Enviar mensagens e mídias
- Configurar webhooks e S3
- Pesquisar em bases de dados
- E muito mais!

O que você gostaria de fazer?`;
                        this.logger.log(`🔄 Usando resposta padrão devido ao erro: ${agentError.message}`);
                    }
                    else {
                        throw agentError;
                    }
                }
                this.logger.log(`📤 Enviando resposta do agente via Wuzapi para: ${data.contact.phone}`);
                const response = yield this.wuzapiChatService.sendText(data.token, {
                    Phone: data.contact.phone,
                    Body: responseAgentText,
                    threadId: data.thread.id,
                    contact: data.contact,
                    sender: {
                        entity: 'AGENT',
                        identifier: data.agent.id,
                        app: 'WHATSAPP_WEB',
                        name: data.agent.name,
                    },
                });
                this.logger.log(`✅ Mensagem do agente enviada com sucesso para: ${data.contact.phone}`);
                return response;
            }
            catch (error) {
                this.logger.error(`❌ Erro crítico ao enviar mensagem do agente: ${error.message}`, {
                    agentId: data.agent.id,
                    agentName: data.agent.name,
                    contactPhone: data.contact.phone,
                    error: error.message,
                    stack: error.stack,
                });
                yield this.wuzapiChatService.createErrorDialog({
                    contact: data.contact,
                    message: data.inputAgentText,
                    timestamp: new Date().toISOString(),
                    threadId: data.thread.id,
                    sender: {
                        entity: 'AGENT',
                        identifier: data.agent.id,
                        app: 'WHATSAPP_WEB',
                        name: data.agent.name,
                    },
                    error: error.message || 'Erro ao enviar mensagem',
                });
                return null;
            }
        });
    }
    isConnectionRequiresCommand(contactPhone) {
        const commanderNumbers = process.env.NUMBERS_WITH_COMMANDER_TO_ACTIVE_IA;
        if (!commanderNumbers) {
            return false;
        }
        const numbersList = commanderNumbers.split(',').map(num => num.trim());
        return numbersList.includes(contactPhone);
    }
    maybeRedirectToAgent(_a) {
        return __awaiter(this, arguments, void 0, function* ({ thread, credential, usableData, contact, }) {
            var _b, _c, _d, _e;
            if (credential.status != 'ACTIVE') {
                this.logger.log(`Credencial não está ativa, não enviando mensagem para o agente`);
                return;
            }
            console.log(thread.responsable);
            console.log(typeof thread.responsable);
            if (thread.responsable &&
                typeof thread.responsable == 'object' &&
                'entity' in thread.responsable &&
                thread.responsable.entity == 'AGENT') {
                this.logger.log(`Thread possui agente responsavel, enviando mensagem para o agente, ${(_b = credential.agent) === null || _b === void 0 ? void 0 : _b.name}`);
                if (usableData.type != 'text') {
                    this.logger.log(`Mensagem não é de texto, não enviando mensagem para o agente`);
                    return;
                }
                const inputAgentText = usableData.message.payload.text;
                if (!inputAgentText) {
                    this.logger.log(`Mensagem não possui texto, não enviando mensagem para o agente`);
                    return;
                }
                const requiresCommand = ((_c = credential.settings) === null || _c === void 0 ? void 0 : _c.number) ? this.isConnectionRequiresCommand((_d = credential.settings) === null || _d === void 0 ? void 0 : _d.number) : false;
                const hasCommandPrefix = inputAgentText.startsWith('!ia');
                console.log(`${colors.yellow}⚠️ requiresCommand:${colors.reset} ${colors.blue}${requiresCommand}${colors.reset}`);
                console.log(`${colors.yellow}⚠️ hasCommandPrefix:${colors.reset} ${colors.blue}${hasCommandPrefix}${colors.reset}`);
                if (requiresCommand && !hasCommandPrefix) {
                    console.log(`${colors.blue}[${colors.blue}DEVELOPMENT${colors.blue}] Credencial está na lista de números que precisam do comando !ia, mas mensagem não começa com !ia, não enviando para o agente`);
                    return;
                }
                const finalInputText = requiresCommand ? inputAgentText.substring(3).trim() : inputAgentText;
                if (!this.isRecentMessage(usableData.timestamp)) {
                    this.logger.log('Mensagem antiga ignorada - não será enviada para a IA');
                    return;
                }
                if (((_e = credential.agent) === null || _e === void 0 ? void 0 : _e.status) != 'ACTIVE') {
                    this.logger.log('Agente não está ativo, não enviando mensagem para o agente');
                    return;
                }
                console.log("ENVIANDO MENSAGEM PARA O AGENTE....");
                yield this.sendMessageToAgent({
                    agent: credential.agent,
                    thread: thread,
                    contact: contact,
                    token: usableData.platformIdentifierToken,
                    inputAgentText: finalInputText,
                });
            }
        });
    }
    processMediaMessage(eventData) {
        return __awaiter(this, void 0, void 0, function* () {
            const message = eventData.event.Message;
            if (message.audioMessage) {
                return yield this.processAudioMessage(eventData.token, message.audioMessage);
            }
            if (message.videoMessage) {
                return yield this.processVideoMessage(eventData.token, message.videoMessage);
            }
            if (message.imageMessage) {
                return yield this.processImageMessage(eventData.token, message.imageMessage);
            }
            if (message.documentMessage) {
                return yield this.processDocumentMessage(eventData.token, message.documentMessage);
            }
            if (message.locationMessage) {
                return yield this.processLocationMessage(eventData.token, message.locationMessage);
            }
            if (message.contactMessage) {
                return yield this.processContactMessage(eventData.token, message.contactMessage);
            }
            const mediaEventMessage = message;
            if (mediaEventMessage.stickerMessage) {
                return yield this.processStickerMessage(eventData.token, mediaEventMessage.stickerMessage);
            }
            this.logger.warn('Tipo de mídia não suportado ou não encontrado');
            return null;
        });
    }
    processAudioMessage(token, audioMessage) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log('Processando mensagem de áudio');
                const audio = yield this.wuzapiChatService.downloadAudio(token, {
                    FileLength: audioMessage.fileLength,
                    FileSHA256: audioMessage.fileSHA256,
                    FileEncSHA256: audioMessage.fileEncSHA256,
                    Mimetype: audioMessage.mimetype,
                    MediaKey: audioMessage.mediaKey,
                    Url: audioMessage.URL,
                });
                this.logger.log('Áudio baixado com sucesso');
                return {
                    type: 'AUDIO',
                    payload: {
                        media: audio.data.Data,
                        mimetype: audioMessage.mimetype,
                        duration: audioMessage.seconds,
                        fileSize: audioMessage.fileLength,
                    },
                };
            }
            catch (error) {
                this.logger.error('Erro ao processar áudio:', error);
                return {
                    type: 'AUDIO_ERROR',
                    payload: {
                        error: error.message || 'Erro ao processar áudio',
                    },
                };
            }
        });
    }
    processVideoMessage(token, videoMessage) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log('Processando mensagem de vídeo');
                const video = yield this.wuzapiChatService.downloadVideo(token, {
                    FileLength: videoMessage.fileLength,
                    FileSHA256: videoMessage.fileSHA256,
                    FileEncSHA256: videoMessage.fileEncSHA256,
                    Mimetype: videoMessage.mimetype,
                    MediaKey: videoMessage.mediaKey,
                    Url: videoMessage.URL,
                });
                this.logger.log('Vídeo baixado com sucesso');
                return {
                    type: 'VIDEO',
                    payload: {
                        media: video.data.Data,
                        mimetype: videoMessage.mimetype,
                        duration: videoMessage.seconds,
                        fileSize: videoMessage.fileLength,
                        width: videoMessage.width,
                        height: videoMessage.height,
                        isGif: videoMessage.gifPlayback || false,
                    },
                };
            }
            catch (error) {
                this.logger.error('Erro ao processar vídeo:', error);
                return {
                    type: 'VIDEO_ERROR',
                    payload: {
                        error: error.message || 'Erro ao processar vídeo',
                    },
                };
            }
        });
    }
    processImageMessage(token, imageMessage) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log('Processando mensagem de imagem');
                const image = yield this.wuzapiChatService.downloadImage(token, {
                    FileLength: imageMessage.fileLength,
                    FileSHA256: imageMessage.fileSHA256,
                    FileEncSHA256: imageMessage.fileEncSHA256,
                    Mimetype: imageMessage.mimetype,
                    MediaKey: imageMessage.mediaKey,
                    Url: imageMessage.URL,
                });
                this.logger.log('Imagem baixada com sucesso');
                return {
                    type: 'IMAGE',
                    payload: {
                        media: image.data.Data,
                        mimetype: imageMessage.mimetype,
                        fileSize: imageMessage.fileLength,
                        width: imageMessage.width,
                        height: imageMessage.height,
                        thumbnail: imageMessage.jpegThumbnail,
                    },
                };
            }
            catch (error) {
                this.logger.error('Erro ao processar imagem:', error);
                return {
                    type: 'IMAGE_ERROR',
                    payload: {
                        error: error.message || 'Erro ao processar imagem',
                    },
                };
            }
        });
    }
    processDocumentMessage(token, documentMessage) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log('Processando mensagem de documento');
                const document = yield this.wuzapiChatService.downloadDocument(token, {
                    FileLength: documentMessage.fileLength,
                    FileSHA256: documentMessage.fileSHA256,
                    FileEncSHA256: documentMessage.fileEncSHA256,
                    Mimetype: documentMessage.mimetype,
                    MediaKey: documentMessage.mediaKey,
                    Url: documentMessage.URL,
                });
                this.logger.log('Documento baixado com sucesso');
                return {
                    type: 'DOCUMENT',
                    payload: {
                        media: document.data.Data,
                        mimetype: documentMessage.mimetype,
                        fileSize: documentMessage.fileLength,
                        fileName: documentMessage.fileName,
                        title: documentMessage.title,
                        pageCount: documentMessage.pageCount,
                        thumbnail: documentMessage.jpegThumbnail,
                    },
                };
            }
            catch (error) {
                this.logger.error('Erro ao processar documento:', error);
                return {
                    type: 'DOCUMENT_ERROR',
                    payload: {
                        error: error.message || 'Erro ao processar documento',
                    },
                };
            }
        });
    }
    processStickerMessage(token, stickerMessage) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log('Processando sticker');
                const sticker = yield this.wuzapiChatService.downloadImage(token, {
                    FileLength: stickerMessage.fileLength,
                    FileSHA256: stickerMessage.fileSHA256,
                    FileEncSHA256: stickerMessage.fileEncSHA256,
                    Mimetype: stickerMessage.mimetype || 'image/webp',
                    MediaKey: stickerMessage.mediaKey,
                    Url: stickerMessage.URL,
                });
                this.logger.log('Sticker baixado com sucesso');
                return {
                    type: 'STICKER',
                    payload: {
                        media: sticker.data.Data,
                        mimetype: stickerMessage.mimetype || 'image/webp',
                        fileSize: stickerMessage.fileLength,
                        isAnimated: stickerMessage.isAnimated || false,
                        stickerName: stickerMessage.stickerName,
                    },
                };
            }
            catch (error) {
                this.logger.error('Erro ao processar sticker:', error);
                return {
                    type: 'STICKER_ERROR',
                    payload: {
                        error: error.message || 'Erro ao processar sticker',
                    },
                };
            }
        });
    }
    processLocationMessage(token, locationMessage) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log('Processando localização');
                let thumbnail = null;
                if (locationMessage.JPEGThumbnail) {
                    if (locationMessage.JPEGThumbnail.startsWith('/9j/') ||
                        locationMessage.JPEGThumbnail.startsWith('data:image/')) {
                        thumbnail = locationMessage.JPEGThumbnail.startsWith('data:')
                            ? locationMessage.JPEGThumbnail
                            : `data:image/jpeg;base64,${locationMessage.JPEGThumbnail}`;
                    }
                }
                this.logger.log('Localização processada com sucesso');
                return {
                    type: 'LOCATION',
                    payload: {
                        latitude: locationMessage.degreesLatitude,
                        longitude: locationMessage.degreesLongitude,
                        thumbnail: thumbnail,
                        name: locationMessage.name,
                        address: locationMessage.address,
                        comment: locationMessage.comment,
                        googleMapsUrl: `https://www.google.com/maps?q=${locationMessage.degreesLatitude},${locationMessage.degreesLongitude}`,
                        appleMapsUrl: `https://maps.apple.com/?q=${locationMessage.degreesLatitude},${locationMessage.degreesLongitude}`,
                    },
                };
            }
            catch (error) {
                this.logger.error('Erro ao processar localização:', error);
                return {
                    type: 'LOCATION_ERROR',
                    payload: {
                        error: error.message || 'Erro ao processar localização',
                    },
                };
            }
        });
    }
    processContactMessage(token, contactMessage) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log('Processando contato vCard');
                const parsedVCard = this.parseVCard(contactMessage.vcard);
                this.logger.log('Contato processado com sucesso');
                return {
                    type: 'CONTACT',
                    payload: {
                        displayName: contactMessage.displayName,
                        vcard: contactMessage.vcard,
                        contactJid: contactMessage.contactJid,
                        parsedData: parsedVCard,
                    },
                };
            }
            catch (error) {
                this.logger.error('Erro ao processar contato:', error);
                return {
                    type: 'CONTACT_ERROR',
                    payload: {
                        error: error.message || 'Erro ao processar contato',
                    },
                };
            }
        });
    }
    parseVCard(vcard) {
        const lines = vcard.split('\n');
        const parsed = {
            name: '',
            fullName: '',
            phones: [],
            emails: [],
            organization: '',
            title: '',
            website: '',
            address: '',
        };
        for (const line of lines) {
            if (line.startsWith('FN:')) {
                parsed.fullName = line.substring(3);
            }
            else if (line.startsWith('N:')) {
                const nameParts = line.substring(2).split(';');
                if (nameParts.length > 1) {
                    parsed.name = `${nameParts[1]} ${nameParts[0]}`.trim();
                }
            }
            else if (line.startsWith('TEL')) {
                const phoneMatch = line.match(/:(.*)/);
                const typeMatch = line.match(/type=([^;:]+)/i);
                if (phoneMatch) {
                    parsed.phones.push({
                        number: phoneMatch[1],
                        type: typeMatch ? typeMatch[1] : 'UNKNOWN',
                    });
                }
            }
            else if (line.startsWith('EMAIL')) {
                const emailMatch = line.match(/:(.*)/);
                const typeMatch = line.match(/type=([^;:]+)/i);
                if (emailMatch) {
                    parsed.emails.push({
                        email: emailMatch[1],
                        type: typeMatch ? typeMatch[1] : 'UNKNOWN',
                    });
                }
            }
            else if (line.startsWith('ORG:')) {
                parsed.organization = line.substring(4);
            }
            else if (line.startsWith('TITLE:')) {
                parsed.title = line.substring(6);
            }
            else if (line.startsWith('URL:')) {
                parsed.website = line.substring(4);
            }
            else if (line.startsWith('ADR')) {
                const addressMatch = line.match(/:(.*)/);
                if (addressMatch) {
                    parsed.address = addressMatch[1].replace(/;/g, ', ');
                }
            }
        }
        if (!parsed.name && parsed.fullName) {
            parsed.name = parsed.fullName;
        }
        return parsed;
    }
    processInteractiveMessage(eventData, preliminaryMessage) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log('Processando mensagem interativa');
                if (preliminaryMessage.type === 'PAYMENT') {
                    return yield this.processPaymentMessage(eventData, preliminaryMessage);
                }
                this.logger.log('Tipo de mensagem interativa não específico, mantendo como INTERACTIVE');
                return preliminaryMessage;
            }
            catch (error) {
                this.logger.error('Erro ao processar mensagem interativa:', error);
                return {
                    type: 'INTERACTIVE_ERROR',
                    payload: {
                        error: error.message || 'Erro ao processar mensagem interativa',
                    },
                };
            }
        });
    }
    processPaymentMessage(eventData, preliminaryMessage) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g;
            try {
                this.logger.log('Processando mensagem de pagamento PIX');
                const buttonParamsJSON = preliminaryMessage.payload.buttonParamsJSON;
                let paymentData;
                try {
                    paymentData = JSON.parse(buttonParamsJSON);
                }
                catch (parseError) {
                    this.logger.error('Erro ao fazer parse do JSON de pagamento:', parseError);
                    throw new Error('Dados de pagamento inválidos');
                }
                const pixSetting = (_a = paymentData.payment_settings) === null || _a === void 0 ? void 0 : _a.find((setting) => setting.type === 'pix_static_code');
                const cardSetting = (_b = paymentData.payment_settings) === null || _b === void 0 ? void 0 : _b.find((setting) => setting.type === 'cards');
                const calculateRealValue = (amount) => {
                    return amount.value / Math.pow(10, amount.offset);
                };
                const totalValue = calculateRealValue(paymentData.total_amount);
                const subtotalValue = calculateRealValue(paymentData.order.subtotal);
                this.logger.log('Mensagem de pagamento processada com sucesso');
                return {
                    type: 'PAYMENT',
                    payload: {
                        currency: paymentData.currency,
                        referenceId: paymentData.reference_id,
                        additionalNote: paymentData.additional_note,
                        totalAmount: totalValue,
                        subtotalAmount: subtotalValue,
                        orderType: paymentData.order.order_type,
                        orderStatus: paymentData.order.status,
                        paymentType: paymentData.type,
                        referral: paymentData.referral,
                        pixInfo: pixSetting
                            ? {
                                merchantName: (_c = pixSetting.pix_static_code) === null || _c === void 0 ? void 0 : _c.merchant_name,
                                pixKey: (_d = pixSetting.pix_static_code) === null || _d === void 0 ? void 0 : _d.key,
                                keyType: (_e = pixSetting.pix_static_code) === null || _e === void 0 ? void 0 : _e.key_type,
                            }
                            : null,
                        cardInfo: cardSetting
                            ? {
                                enabled: ((_f = cardSetting.cards) === null || _f === void 0 ? void 0 : _f.enabled) || false,
                            }
                            : null,
                        items: ((_g = paymentData.order.items) === null || _g === void 0 ? void 0 : _g.map((item) => ({
                            retailerId: item.retailer_id,
                            name: item.name,
                            quantity: item.quantity,
                            amount: calculateRealValue(item.amount),
                        }))) || [],
                        rawData: paymentData,
                    },
                };
            }
            catch (error) {
                this.logger.error('Erro ao processar mensagem de pagamento:', error);
                return {
                    type: 'PAYMENT_ERROR',
                    payload: {
                        error: error.message || 'Erro ao processar pagamento',
                    },
                };
            }
        });
    }
};
exports.InternalWebhookService = InternalWebhookService;
exports.InternalWebhookService = InternalWebhookService = InternalWebhookService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [thread_service_1.ThreadService,
        contact_service_1.ContactService,
        dialog_service_1.DialogService,
        credential_service_1.CredentialService,
        thread_member_service_1.ThreadMemberService,
        wuzapi_user_service_1.WuzapiUserService,
        wuzapi_chat_service_1.WuzapiChatService,
        agent_volt_service_1.AgentVoltService,
        contact_processing_service_1.ContactProcessingService,
        local_queue_service_1.LocalQueueService,
        internal_webhook_connected_event_service_1.InternalWebhookConnectedEventService,
        websocket_service_1.WebSocketService])
], InternalWebhookService);
//# sourceMappingURL=internal-webhook.service.js.map