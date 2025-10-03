import { Injectable, Logger } from '@nestjs/common';
import { Contact, Thread } from 'prisma/types';
import { AgentWithPayload } from 'src/api/chat/chat.service';
import { ContactService } from 'src/api/contact/contact.service';
import {
    CredentialService,
    CredentialWithWorkspace,
} from 'src/api/credential/credential.service';
import { DialogService } from 'src/api/dialog/dialog.service';
import { ThreadService } from 'src/api/thread/thread.service';
import { ThreadMemberService } from 'src/api/thread_member/thread-member.service';
import { AgentVoltService } from 'src/services/agent-volt.service';
import { ContactProcessingService } from 'src/services/contact-processing.service';
import { LocalQueueService } from 'src/services/local-queue.service';
import { VoltAgentTextResponse } from 'src/services/types-volt-agent';
import { WebhookRequest } from 'src/types/webhook-request';
import { WebSocketService } from 'src/websocket/websocket.service';
import { WuzapiChatService } from '../chat/wuzapi-chat.service';
import { WuzapiUserService } from '../user/wuzapi-user.service';
import { sanitizeWhatsAppNumber } from '../utils/whatsapp-number.utils';
import { InternalWebhookConnectedEventService } from './services/internal-webhook-connected-event.service';
import {
    AudioMessage,
    ContactMessage,
    DocumentMessage,
    ImageMessage,
    LocationMessage,
    PaymentInfo,
    VideoMessage,
    WebhookMessageEvent,
} from './types/Message-event';
import { WebhookMessageMediaEvent } from './types/Message-media-event';
import { InternalWebhookEvent } from './types/type';

// Cores ANSI para logs
const colors = {
    blue: '\x1b[34m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    red: '\x1b[31m',
    reset: '\x1b[0m',
    bold: '\x1b[1m'
};

// Configuração para filtrar mensagens antigas
// Mensagens mais antigas que este valor (em milissegundos) serão ignoradas
// Exemplo: se MESSAGE_AGE_LIMIT_MS = 5000, apenas mensagens enviadas há menos de 5 segundos serão processadas
const MESSAGE_AGE_LIMIT_MS = 10000; // 10 segundos = 10000ms

/**
 * 🎯 Service para webhook interno
 *
 * Processa eventos recebidos via webhook interno
 */
@Injectable()
export class InternalWebhookService {
    constructor(
        private readonly threadService: ThreadService,
        private readonly contactService: ContactService,
        private readonly dialogService: DialogService,
        private readonly credentialService: CredentialService,
        private readonly threadMemberService: ThreadMemberService,
        private readonly wuzapiUserService: WuzapiUserService,
        private readonly wuzapiChatService: WuzapiChatService,
        private readonly agentVoltService: AgentVoltService,
        private readonly contactProcessingService: ContactProcessingService,
        private readonly localQueueService: LocalQueueService,
        private readonly internalWebhookConnectedEventService: InternalWebhookConnectedEventService,
        private readonly webSocketService: WebSocketService,
    ) { }
    private readonly logger = new Logger(InternalWebhookService.name);

    /**
     * Log do evento recebido
     */
    logEvent(eventData: InternalWebhookEvent): void {
        switch (eventData.type) {
            case 'Message':
                // this.handleMessage(eventData);
                // console.log(`${colors.blue}📨 Mensagem recebida:${colors.reset} ${colors.green}${eventData.type}${colors.reset}`);
                break;
            case 'Connected':
                this.internalWebhookConnectedEventService.handleConnected(eventData);
                break;
            default:
                // this.logger.warn('Evento não tratado:', eventData.type);
                // console.log(`${colors.yellow}⚠️ Evento não tratado:${colors.reset} ${colors.red}${eventData.type}${colors.reset}`);
                break;
        }
    }

    /**
     * Sanitiza número do WhatsApp removendo sufixos e caracteres especiais
     * @param whatsappNumber - Número em formatos como:
     *   - "11777665544@s.whatsapp.net"
     *   - "+554896839045:94@s.whatsapp.net"
     *   - "554896839045:94@s.whatsapp.net"
     * @returns Apenas o número limpo "11777665544" ou "554896839045"
     */

    /**
     * Processa o pushName verificando se é um número e usando o nome verificado quando disponível
     * @param pushName - Nome push do WhatsApp
     * @param verifiedName - Objeto com detalhes do nome verificado
     * @returns Nome processado baseado na lógica de verificação
     */
    processPushName(pushName: string, verifiedName: any): string {
        if (!pushName) {
            return '';
        }

        // Tenta converter o pushName para número
        const parsedNumber = parseInt(pushName, 10);

        // Se conseguir converter para número (não é NaN e a string original contém apenas dígitos)
        if (!isNaN(parsedNumber) && /^\d+$/.test(pushName)) {
            // Verifica se existe nome verificado
            if (verifiedName?.Details?.verifiedName) {
                return verifiedName.Details.verifiedName;
            }
            // Se não tiver nome verificado, retorna o número como string
            return pushName;
        }

        // Se não conseguir converter para número, mantém o pushName original
        return pushName;
    }

    /**
     * Converte timestamp do WuzAPI para Unix timestamp (ms)
     * @param wuzapiTimestamp - Timestamp do WuzAPI (string)
     * @returns Unix timestamp em milissegundos
     */
    private parseWuzapiTimestamp(wuzapiTimestamp?: string): number {
        if (!wuzapiTimestamp) {
            this.logger.debug('Timestamp não fornecido, usando timestamp atual');
            return Date.now();
        }

        try {
            // Tentar converter diretamente se for número
            const numericTimestamp = Number(wuzapiTimestamp);
            if (!isNaN(numericTimestamp)) {
                // Se for muito pequeno, provavelmente é timestamp em segundos, converter para ms
                if (numericTimestamp < 10000000000) { // Menor que 10 bilhões = segundos
                    const unixMs = numericTimestamp * 1000;
                    this.logger.debug(`Timestamp convertido de segundos para ms: ${wuzapiTimestamp} → ${unixMs}`);
                    return unixMs;
                }
                // Já em milissegundos
                this.logger.debug(`Timestamp já em ms: ${numericTimestamp}`);
                return numericTimestamp;
            }

            // Tentar parse como ISO date
            const parsedDate = new Date(wuzapiTimestamp);
            if (!isNaN(parsedDate.getTime())) {
                const unixMs = parsedDate.getTime();
                this.logger.debug(`Timestamp ISO convertido para Unix: ${wuzapiTimestamp} → ${unixMs}`);
                return unixMs;
            }

            // Se tudo falhar, usar timestamp atual
            this.logger.warn(`Timestamp inválido: ${wuzapiTimestamp}, usando timestamp atual`);
            return Date.now();
        } catch (error) {
            this.logger.error(`Erro ao converter timestamp ${wuzapiTimestamp}:`, error);
            return Date.now();
        }
    }

    /**
     * Verifica se a mensagem é recente (dentro do limite configurado)
     * @param timestamp - Timestamp da mensagem no formato ISO
     * @returns true se a mensagem for recente, false caso contrário
     */
    private isRecentMessage(timestamp: string): boolean {
        try {
            const messageDate = new Date(timestamp);
            const now = new Date();
            const diffInMs = now.getTime() - messageDate.getTime();

            // Considera mensagem recente se foi enviada há menos do que o limite configurado
            const isRecent = diffInMs <= MESSAGE_AGE_LIMIT_MS;

            if (!isRecent) {
                const diffInSeconds = (diffInMs / 1000).toFixed(2);
                const limitInSeconds = (MESSAGE_AGE_LIMIT_MS / 1000).toFixed(2);
                this.logger.log(
                    `Mensagem antiga ignorada. Diferença: ${diffInSeconds}s (limite: ${limitInSeconds}s). Timestamp: ${timestamp}`
                );
            }

            return isRecent;
        } catch (error) {
            this.logger.error('Erro ao verificar timestamp da mensagem:', error);
            return false;
        }
    }

    async handleMessage(eventData: WebhookMessageEvent): Promise<void> {
        let message = this.mapMessageContent({
            type: eventData.event.Info.Type,
            message: eventData.event.Message,
        });

        // Processar diferentes tipos de mídia
        if (eventData.event.Info.Type === 'media') {
            const mediaMessage = await this.processMediaMessage(eventData);
            if (mediaMessage) {
                message = mediaMessage;
            }
        }

        // Processar mensagens interativas (como pagamentos)
        if (message.type === 'PAYMENT' || message.type === 'INTERACTIVE') {
            const interactiveMessage = await this.processInteractiveMessage(
                eventData,
                message,
            );
            if (interactiveMessage) {
                message = interactiveMessage;
            }
        }

        //Sempre vai ser de mim(usando meu numero), ou para mim(para o meu numero)
        const usableData = {
            sender: sanitizeWhatsAppNumber(eventData.event.Info.Sender),
            destination: sanitizeWhatsAppNumber(eventData.event.Info.Chat),
            pushName: this.processPushName(
                eventData.event.Info.PushName,
                eventData.event.Info.VerifiedName,
            ),
            message: message,
            timestamp: eventData.event.Info.Timestamp,
            type: eventData.event.Info.Type,
            isGroup: eventData.event.Info.IsGroup,
            isFromMe: eventData.event.Info.IsFromMe,
            isDirectToMe:
                !eventData.event.Info.IsFromMe && !eventData.event.Info.IsGroup,
            isStatus:
                sanitizeWhatsAppNumber(eventData.event.Info.Chat) ==
                'status@broadcast',
            platformIdentifierToken: eventData.token,
        };

        if (usableData.isStatus) {
            this.logger.log(
                'Evento de status recebido:',
                JSON.stringify(eventData, null, 2),
            );
            return;
        }

        if (usableData.sender.includes('@newsletter')) {
            this.logger.log(
                'Evento de newsletter recebido:',
                JSON.stringify(eventData, null, 2),
            );
            return;
        }

        const credential = await this.credentialService.findByWuzapiToken(
            eventData.token,
        );
        console.log('Agente da Credencial:', credential?.agent?.id);

        if (!credential) {
            this.logger.error(
                'Credencial não encontrada para o token:',
                eventData.token,
            );
            return;
        }

        if (!credential.workspace?.id) {
            this.logger.error(
                'Workspace não encontrado para a credencial:',
                eventData.token,
            );
            return;
        }

        if (usableData.isDirectToMe) {
            await this.onReceiveInboundMessage({
                usableData,
                event: eventData,
                credential: credential as CredentialWithWorkspace,
            });
        }

        if (usableData.isFromMe) {
            await this.onReceiveOutboundMessage({
                usableData,
                credential: credential as CredentialWithWorkspace,
            });
        }

        //  Pegar o meu workspaceId
        //  Verificar se eu tenho o contato do usuario
        //  Se eu não tenho o contato, criar o contato e a thread
        //  Se eu tenho o contato, verificar se contato possui thread, se náo, cria a thread

        //  Verificar se a mensagem e para mim
        //  Se a mensagem foi enviada para mim, criar um dialog de minha mensagem.
        //  Se a mensagem foi enviada para outro usuario, criar um dialog de mensagem do outro usuario.

        //Ao criar a thread, o objeto do responsable sera igual ao dialog do _SENDER_

        // quanto tiver thread.responsable.entity == "agent" vai, ee, direcionar para o agente responder,

        this.logger.log(
            'Evento de mensagem recebido:',
            JSON.stringify(usableData, null, 2),
        );
    }

    async onReceiveInboundMessage({
        usableData,
        event,
        credential,
    }: {
        usableData: any;
        event: WebhookMessageEvent;
        credential: CredentialWithWorkspace;
    }) {
        // 🔒 Solução thread-safe para criação de contatos
        // Usa fila local para evitar race conditions quando múltiplos eventos chegam simultaneamente

        if (!credential.workspace?.id) {
            this.logger.error(
                'Workspace não encontrado para a credencial:',
                event.token,
            );
            return;
        }

        // 1. Verificar se já temos o contato
        let contact = await this.contactProcessingService.getExistingContact(
            usableData.sender,
            credential.workspace.id,
        );

        let thread: Thread | undefined;

        if (!contact) {
            // 2. Se não temos o contato, processar criação via fila thread-safe
            this.logger.debug(`Processando criação de contato via fila: ${usableData.sender}`);

            try {
                const avatar = await this.getUserAvatar({
                    whatsappNumber: usableData.sender,
                    token: usableData.platformIdentifierToken,
                });

                const responsable = this.getResponsable(credential);

                // Converter timestamp do WuzAPI para Unix timestamp
                const messageTimestamp = this.parseWuzapiTimestamp(event.event?.Info?.Timestamp);

                const creationResult = await this.contactProcessingService.processContactCreation({
                    whatsappNumber: usableData.sender,
                    pushName: usableData.pushName,
                    workspaceId: credential.workspace.id,
                    avatar: avatar || undefined,
                    messageId: event.event?.Info?.ID || `${Date.now()}-${Math.random()}`, // ID único da mensagem
                    timestamp: messageTimestamp,
                    threadData: {
                        context: usableData.message,
                        responsable: responsable,
                    },
                });

                contact = creationResult.contact;
                thread = creationResult.thread;

                this.logger.debug(`Contato e thread criados com sucesso: ${contact.id}, ${thread?.id}`);

                // Log para debugging de mensagens perdidas
                this.logger.log(`🎯 MENSAGEM PROCESSADA: ID=${event.event?.Info?.ID}, Timestamp=${messageTimestamp}, Contato=${contact.id}`);

            } catch (error) {
                this.logger.error(`Erro ao processar criação de contato para ${usableData.sender}:`, error);

                // Tenta buscar novamente caso tenha sido criado por outro processo
                contact = await this.contactProcessingService.getExistingContact(
                    usableData.sender,
                    credential.workspace.id,
                );

                if (!contact) {
                    this.logger.error(`Falha crítica: não foi possível criar nem encontrar contato para ${usableData.sender}`);
                    return;
                }
            }
        }

        // 3. Se chegamos aqui, temos um contato válido
        if (!thread) {
            // Buscar a thread do contato existente
            const contactThreadMember = await this.threadMemberService.findByEntity(
                'CONTACT',
                contact.id,
            );

            if (contactThreadMember.length == 0) {
                this.logger.warn(`Contato ${contact.id} não possui threadMember`);
                return;
            }

            thread = await this.threadService.findOne(
                contactThreadMember[0].thread.id,
            );

            if (!thread) {
                this.logger.warn(`Thread não encontrada para contato ${contact.id}`);
                return;
            }
        }

        // 4. Criar o diálogo e processar mensagem
        const data = this.mountDialogData({
            contact: contact,
            event: event,
            usableData: usableData,
        });

        const dialog = await this.createDialog({
            threadId: thread.id,
            content: data.content,
            sender: data.sender,
            destination: data.destination,
            metadata: data.metadata,
            event: event,
        });

        // 5. Emitir evento WebSocket para atualização em tempo real
        await this.emitNewMessageWebSocket(thread.id, dialog, contact);

        console.log(`${colors.blue} Verificando se a mensagem deve ser redirecionada para o agente...`);

        // 6. Redirecionar para agente se necessário
        await this.maybeRedirectToAgent({
            thread,
            credential,
            usableData,
            contact,
        });

        this.logger.debug(`Mensagem processada com sucesso para contato ${contact.id} na thread ${thread?.id}`);

        // Log final para rastreamento
        this.logger.log(`🏁 MENSAGEM FINALIZADA: ID=${event.event?.Info?.ID}, Contato=${contact.id}, Thread=${thread?.id}`);
    }

    /**
     * Método para debugging - retorna estatísticas da fila
     */
    getQueueDebugInfo() {
        return {
            timestamp: new Date().toISOString(),
            queueStats: this.contactProcessingService.getDetailedStats(),
            localQueueStatus: this.localQueueService.getQueueStatus(),
            localQueueStats: this.localQueueService.getQueueStats()
        };
    }

    getResponsable(crendential: CredentialWithWorkspace): WebhookRequest['sender'] {
        const { agent } = crendential;

        console.log(`${colors.yellow} Gerando responsable da Thread...`);
        console.log(agent?.status)

        if (agent?.status === 'ACTIVE') {
            return {
                entity: 'AGENT',
                identifier: agent.id,
                app: 'WHATSAPP_WEB',
                name: agent.name,
            };
        }

        return {
            entity: 'USER',
            identifier: '', //createdById,
            app: 'WHATSAPP_WEB',
            name: '',
        };

        // const responsable:
        //   | WebhookRequest['destination']
        //   | WebhookRequest['sender'] = {
        //   entity: agent?.id ? 'AGENT' : 'USER',
        //   identifier: agent?.id ? agent.id : '',
        //   app: 'WHATSAPP_WEB',
        // };
        // return responsable;
    }

    async onReceiveOutboundMessage({
        usableData,
        credential,
    }: {
        usableData: any;
        credential: CredentialWithWorkspace;
    }) { }

    async getContact(
        whatsappNumber: string,
        workspaceId?: string,
    ): Promise<Contact | null> {
        if (!workspaceId) {
            // Se não tiver workspaceId, buscar em todos os workspaces
            return this.contactService.findByPhone(whatsappNumber, '');
        }
        return this.contactService.findByPhone(whatsappNumber, workspaceId);
    }

    async createDialog(data: {
        threadId: string;
        content: WebhookRequest['content'];
        sender: WebhookRequest['sender'];
        destination: WebhookRequest['destination'];
        metadata: WebhookRequest['metadata'];
        event: WebhookMessageEvent;
    }) {
        const dialog = await this.dialogService.create({
            threadId: data.threadId,
            content: data.content,
            sender: data.sender,
            destination: data.destination,
            metadata: data.metadata,
        });
        return dialog;
    }

    /**
     * Emite evento WebSocket para nova mensagem
     */
    async emitNewMessageWebSocket(threadId: string, dialog: any, contact: any): Promise<void> {
        try {
            console.log(`${colors.yellow} Emitindo evento WebSocket para thread ${threadId}: nova mensagem`);
            // Emitir para a sala específica da thread
            await this.webSocketService.emitThreadUpdate(threadId, 'new_message', {
                dialog: {
                    ...dialog,
                    timestamp: dialog.timestamp ? new Date(dialog.timestamp) : new Date(),
                },
                contact: {
                    id: contact.id,
                    name: contact.name,
                    phone: contact.phone,
                    photoUrl: contact.photoUrl,
                },
                threadId: threadId,
            });

            this.logger.log(`📡 Evento WebSocket emitido para thread ${threadId}: nova mensagem`);
        } catch (error) {
            this.logger.error(`Erro ao emitir evento WebSocket para thread ${threadId}:`, error);
        }
    }

    async getUserAvatar({
        whatsappNumber,
        token,
    }: {
        whatsappNumber: string;
        token: string;
    }) {
        try {
            const avatar = await this.wuzapiUserService.getUserAvatar(token, {
                Phone: whatsappNumber,
                Preview: true,
            });

            return avatar.data.url;
        } catch (error) {
            this.logger.error('Erro ao obter avatar do usuário:', error);
            return undefined;
        }
    }

    mapMessageContent({
        type,
        message,
    }: {
        message:
        | WebhookMessageEvent['event']['Message']
        | WebhookMessageMediaEvent['event']['Message'];
        type: string;
    }) {
        switch (type) {
            case 'text':
                const textMessage = message as WebhookMessageEvent['event']['Message'];

                // Verificar se é uma mensagem interativa (pagamento)
                if (textMessage.interactiveMessage) {
                    const interactive = textMessage.interactiveMessage;
                    const buttons =
                        interactive.InteractiveMessage?.NativeFlowMessage?.buttons || [];

                    // Verificar se tem botão de pagamento
                    const paymentButton = buttons.find(
                        (btn) => btn.name === 'payment_info',
                    );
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

                    // Outros tipos de mensagens interativas podem ser adicionados aqui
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
                        text:
                            textMessage.conversation || textMessage.extendedTextMessage?.text,
                    },
                };
            case 'media':
                const mediaMessage = message as WebhookMessageEvent['event']['Message'];

                // Determinar o tipo específico de mídia
                if (mediaMessage.audioMessage) {
                    return {
                        type: 'AUDIO',
                        payload: {
                            mediaType: 'audio',
                            mimetype: mediaMessage.audioMessage.mimetype,
                            fileSize: mediaMessage.audioMessage.fileLength,
                        },
                    };
                } else if (mediaMessage.videoMessage) {
                    return {
                        type: 'VIDEO',
                        payload: {
                            mediaType: 'video',
                            mimetype: mediaMessage.videoMessage.mimetype,
                            fileSize: mediaMessage.videoMessage.fileLength,
                        },
                    };
                } else if (mediaMessage.imageMessage) {
                    return {
                        type: 'IMAGE',
                        payload: {
                            mediaType: 'image',
                            mimetype: mediaMessage.imageMessage.mimetype,
                            fileSize: mediaMessage.imageMessage.fileLength,
                        },
                    };
                } else if (mediaMessage.documentMessage) {
                    return {
                        type: 'DOCUMENT',
                        payload: {
                            mediaType: 'document',
                            mimetype: mediaMessage.documentMessage.mimetype,
                            fileSize: mediaMessage.documentMessage.fileLength,
                            fileName: mediaMessage.documentMessage.fileName,
                        },
                    };
                } else if (mediaMessage.locationMessage) {
                    return {
                        type: 'LOCATION',
                        payload: {
                            mediaType: 'location',
                            latitude: mediaMessage.locationMessage.degreesLatitude,
                            longitude: mediaMessage.locationMessage.degreesLongitude,
                            thumbnail: mediaMessage.locationMessage.JPEGThumbnail,
                        },
                    };
                } else if (mediaMessage.contactMessage) {
                    return {
                        type: 'CONTACT',
                        payload: {
                            mediaType: 'contact',
                            vcard: mediaMessage.contactMessage.vcard,
                            displayName: mediaMessage.contactMessage.displayName,
                            contactJid: mediaMessage.contactMessage.contactJid,
                        },
                    };
                } else {
                    // Verificar se é um sticker
                    const fallbackMediaMessage =
                        message as WebhookMessageMediaEvent['event']['Message'];
                    if (fallbackMediaMessage.stickerMessage) {
                        return {
                            type: 'STICKER',
                            payload: {
                                mediaType: 'sticker',
                                media: fallbackMediaMessage.stickerMessage.URL,
                                mimetype:
                                    fallbackMediaMessage.stickerMessage.mimetype || 'image/webp',
                                fileSize: fallbackMediaMessage.stickerMessage.fileLength || 0,
                            },
                        };
                    }

                    // Fallback para outros tipos de mídia não suportados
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

    mountDialogData(data: {
        contact: Contact;
        event: WebhookMessageEvent;
        usableData: any;
    }): Omit<WebhookRequest, 'session_id'> {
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
            metadata: {
                ...data.event,
            },
            timestamp: data.usableData.timestamp,
        };
    }

    async sendMessageToAgent(data: {
        agent: AgentWithPayload;
        thread: Thread;
        contact: Contact;
        token: string;
        inputAgentText: string;
    }) {
        try {
            this.logger.log(
                `🤖 Iniciando envio de mensagem do agente ${data.agent.name} para contato ${data.contact.phone}`,
            );

            if (!data.contact.phone) {
                throw new Error('Contato não possui telefone');
            }

            // Chamar o agente com timeout e retry
            let responseAgent: VoltAgentTextResponse | null = null;
            let responseAgentText;

            try {
                this.logger.log(
                    `🧠 Chamando AgentVolt para processar mensagem: "${data.inputAgentText}"`,
                );

                responseAgent = await this.agentVoltService.voltAgentAgentText(
                    'dynamic-agent',
                    data.inputAgentText,
                    data.contact.id,
                    data.thread.id,
                    data.agent,
                    {
                        contextLimit: 10,
                        temperature: 0.7,
                        maxTokens: 1000,
                    },
                );

                responseAgentText = responseAgent.data.text;
                this.logger.log(
                    `✅ AgentVolt respondeu: "${responseAgentText.substring(0, 100)}..."`,
                );
            } catch (agentError) {
                this.logger.error(`❌ Erro no AgentVolt: ${agentError.message}`);

                // Se for erro de timeout ou conectividade, usar resposta padrão
                if (
                    agentError.message.includes('Timeout') ||
                    agentError.message.includes('conectividade')
                ) {
                    responseAgentText = `Olá! 😊 Como posso te ajudar hoje? Sou um assistente inteligente que pode te auxiliar com diversas tarefas, incluindo:

- Consultar informações do tempo
- Gerenciar usuários e sessões do WhatsApp
- Enviar mensagens e mídias
- Configurar webhooks e S3
- Pesquisar em bases de dados
- E muito mais!

O que você gostaria de fazer?`;
                    this.logger.log(
                        `🔄 Usando resposta padrão devido ao erro: ${agentError.message}`,
                    );
                } else {
                    throw agentError;
                }
            }

            // Enviar mensagem via Wuzapi com retry logic já implementado
            this.logger.log(
                `📤 Enviando resposta do agente via Wuzapi para: ${data.contact.phone}`,
            );

            const response = await this.wuzapiChatService.sendText(data.token, {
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

            this.logger.log(
                `✅ Mensagem do agente enviada com sucesso para: ${data.contact.phone}`,
            );
            return response;
        } catch (error) {
            this.logger.error(
                `❌ Erro crítico ao enviar mensagem do agente: ${error.message}`,
                {
                    agentId: data.agent.id,
                    agentName: data.agent.name,
                    contactPhone: data.contact.phone,
                    error: error.message,
                    stack: error.stack,
                },
            );

            // Criar dialog de erro
            await this.wuzapiChatService.createErrorDialog({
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
    }

    /**
     * Verifica se o número do contato está na lista de números que precisam do comando !ia para enviar para a IA
     * @param contactPhone - Número do contato
     * @returns true se o número está na lista (precisa do !ia), false caso contrário (envia automaticamente)
     */
    private isConnectionRequiresCommand(contactPhone: string): boolean {
        const commanderNumbers = process.env.NUMBERS_WITH_COMMANDER_TO_ACTIVE_IA;

        if (!commanderNumbers) {
            return false;
        }

        const numbersList = commanderNumbers.split(',').map(num => num.trim());
        return numbersList.includes(contactPhone);
    }

    async maybeRedirectToAgent({
        thread,
        credential,
        usableData,
        contact,
    }: {
        thread: Thread;
        credential: CredentialWithWorkspace;
        usableData: any;
        contact: Contact;
    }) {
        if (credential.status != 'ACTIVE') {
            this.logger.log(
                `Credencial não está ativa, não enviando mensagem para o agente`,
            );
            return;
        }

        console.log(thread.responsable)
        console.log(typeof thread.responsable)



        if (
            thread.responsable &&
            typeof thread.responsable == 'object' &&
            'entity' in thread.responsable &&
            thread.responsable.entity == 'AGENT'
        ) {
            this.logger.log(
                `Thread possui agente responsavel, enviando mensagem para o agente, ${credential.agent?.name}`,
            );

            if (usableData.type != 'text') {
                this.logger.log(
                    `Mensagem não é de texto, não enviando mensagem para o agente`,
                );
                return;
            }

            const inputAgentText = usableData.message.payload.text;

            if (!inputAgentText) {
                this.logger.log(
                    `Mensagem não possui texto, não enviando mensagem para o agente`,
                );
                return;
            }

            // Verificar se o contato precisa do comando !ia ou se a mensagem começa com !ia
            const requiresCommand = credential.settings?.number ? this.isConnectionRequiresCommand(credential.settings?.number) : false;
            const hasCommandPrefix = inputAgentText.startsWith('!ia');


            console.log(`${colors.yellow}⚠️ requiresCommand:${colors.reset} ${colors.blue}${requiresCommand}${colors.reset}`);
            console.log(`${colors.yellow}⚠️ hasCommandPrefix:${colors.reset} ${colors.blue}${hasCommandPrefix}${colors.reset}`);

            // Se o contato precisa do comando mas não tem o prefixo !ia, não enviar
            if (requiresCommand && !hasCommandPrefix) {
                console.log(`${colors.blue}[${colors.blue}DEVELOPMENT${colors.blue}] Credencial está na lista de números que precisam do comando !ia, mas mensagem não começa com !ia, não enviando para o agente`)
                return;
            }

            // Se o contato não precisa do comando, usar texto original; se precisa, remover o prefixo !ia
            const finalInputText = requiresCommand ? inputAgentText.substring(3).trim() : inputAgentText;

            // Verificar se a mensagem é recente antes de enviar para a IA
            if (!this.isRecentMessage(usableData.timestamp)) {
                this.logger.log('Mensagem antiga ignorada - não será enviada para a IA');
                return;
            }

            if (credential.agent?.status != 'ACTIVE') {
                this.logger.log('Agente não está ativo, não enviando mensagem para o agente');
                return;
            }

            console.log("ENVIANDO MENSAGEM PARA O AGENTE....")

            await this.sendMessageToAgent({
                agent: credential.agent as unknown as AgentWithPayload,
                thread: thread,
                contact: contact,
                token: usableData.platformIdentifierToken,
                inputAgentText: finalInputText,
            });
        }
    }

    /**
     * 🎯 Processa mensagens de mídia (áudio, vídeo, imagem, documento)
     *
     * @param eventData - Dados do evento de webhook
     * @returns Mensagem processada ou null se não foi possível processar
     */
    async processMediaMessage(
        eventData: WebhookMessageEvent,
    ): Promise<any | null> {
        const message = eventData.event.Message;

        if (message.audioMessage) {
            return await this.processAudioMessage(
                eventData.token,
                message.audioMessage,
            );
        }

        if (message.videoMessage) {
            return await this.processVideoMessage(
                eventData.token,
                message.videoMessage,
            );
        }

        if (message.imageMessage) {
            return await this.processImageMessage(
                eventData.token,
                message.imageMessage,
            );
        }

        if (message.documentMessage) {
            return await this.processDocumentMessage(
                eventData.token,
                message.documentMessage,
            );
        }

        if (message.locationMessage) {
            return await this.processLocationMessage(
                eventData.token,
                message.locationMessage,
            );
        }

        if (message.contactMessage) {
            return await this.processContactMessage(
                eventData.token,
                message.contactMessage,
            );
        }

        // Verificar se é um sticker no caso de WebhookMessageMediaEvent
        const mediaEventMessage = message as any;
        if (mediaEventMessage.stickerMessage) {
            return await this.processStickerMessage(
                eventData.token,
                mediaEventMessage.stickerMessage,
            );
        }

        this.logger.warn('Tipo de mídia não suportado ou não encontrado');
        return null;
    }

    /**
     * 🎯 Processa mensagem de áudio
     */
    async processAudioMessage(
        token: string,
        audioMessage: AudioMessage,
    ): Promise<any> {
        try {
            this.logger.log('Processando mensagem de áudio');

            const audio = await this.wuzapiChatService.downloadAudio(token, {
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
        } catch (error) {
            this.logger.error('Erro ao processar áudio:', error);
            return {
                type: 'AUDIO_ERROR',
                payload: {
                    error: error.message || 'Erro ao processar áudio',
                },
            };
        }
    }

    /**
     * 🎯 Processa mensagem de vídeo
     */
    async processVideoMessage(
        token: string,
        videoMessage: VideoMessage,
    ): Promise<any> {
        try {
            this.logger.log('Processando mensagem de vídeo');

            const video = await this.wuzapiChatService.downloadVideo(token, {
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
        } catch (error) {
            this.logger.error('Erro ao processar vídeo:', error);
            return {
                type: 'VIDEO_ERROR',
                payload: {
                    error: error.message || 'Erro ao processar vídeo',
                },
            };
        }
    }

    /**
     * 🎯 Processa mensagem de imagem
     */
    async processImageMessage(
        token: string,
        imageMessage: ImageMessage,
    ): Promise<any> {
        try {
            this.logger.log('Processando mensagem de imagem');

            const image = await this.wuzapiChatService.downloadImage(token, {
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
        } catch (error) {
            this.logger.error('Erro ao processar imagem:', error);
            return {
                type: 'IMAGE_ERROR',
                payload: {
                    error: error.message || 'Erro ao processar imagem',
                },
            };
        }
    }

    /**
     * 🎯 Processa mensagem de documento
     */
    async processDocumentMessage(
        token: string,
        documentMessage: DocumentMessage,
    ): Promise<any> {
        try {
            this.logger.log('Processando mensagem de documento');

            const document = await this.wuzapiChatService.downloadDocument(token, {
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
        } catch (error) {
            this.logger.error('Erro ao processar documento:', error);
            return {
                type: 'DOCUMENT_ERROR',
                payload: {
                    error: error.message || 'Erro ao processar documento',
                },
            };
        }
    }

    /**
     * 🎯 Processa mensagem de sticker
     */
    async processStickerMessage(
        token: string,
        stickerMessage: any,
    ): Promise<any> {
        try {
            this.logger.log('Processando sticker');

            // Para stickers, geralmente usamos downloadImage pois são baseados em imagem
            const sticker = await this.wuzapiChatService.downloadImage(token, {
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
        } catch (error) {
            this.logger.error('Erro ao processar sticker:', error);
            return {
                type: 'STICKER_ERROR',
                payload: {
                    error: error.message || 'Erro ao processar sticker',
                },
            };
        }
    }

    /**
     * 🎯 Processa mensagem de localização
     */
    async processLocationMessage(
        token: string,
        locationMessage: LocationMessage,
    ): Promise<any> {
        try {
            this.logger.log('Processando localização');

            let thumbnail: string | null = null;

            // Se houver thumbnail, processar como base64
            if (locationMessage.JPEGThumbnail) {
                // Verificar se já está em formato data URL
                if (
                    locationMessage.JPEGThumbnail.startsWith('/9j/') ||
                    locationMessage.JPEGThumbnail.startsWith('data:image/')
                ) {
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
                    // URLs úteis para mapas
                    googleMapsUrl: `https://www.google.com/maps?q=${locationMessage.degreesLatitude},${locationMessage.degreesLongitude}`,
                    appleMapsUrl: `https://maps.apple.com/?q=${locationMessage.degreesLatitude},${locationMessage.degreesLongitude}`,
                },
            };
        } catch (error) {
            this.logger.error('Erro ao processar localização:', error);
            return {
                type: 'LOCATION_ERROR',
                payload: {
                    error: error.message || 'Erro ao processar localização',
                },
            };
        }
    }

    /**
     * 🎯 Processa mensagem de contato (vCard)
     */
    async processContactMessage(
        token: string,
        contactMessage: ContactMessage,
    ): Promise<any> {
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
        } catch (error) {
            this.logger.error('Erro ao processar contato:', error);
            return {
                type: 'CONTACT_ERROR',
                payload: {
                    error: error.message || 'Erro ao processar contato',
                },
            };
        }
    }

    /**
     * 🎯 Parseia vCard para extrair informações estruturadas
     */
    private parseVCard(vcard: string): any {
        const lines = vcard.split('\n');
        const parsed: any = {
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
            } else if (line.startsWith('N:')) {
                const nameParts = line.substring(2).split(';');
                if (nameParts.length > 1) {
                    parsed.name = `${nameParts[1]} ${nameParts[0]}`.trim();
                }
            } else if (line.startsWith('TEL')) {
                const phoneMatch = line.match(/:(.*)/);
                const typeMatch = line.match(/type=([^;:]+)/i);
                if (phoneMatch) {
                    parsed.phones.push({
                        number: phoneMatch[1],
                        type: typeMatch ? typeMatch[1] : 'UNKNOWN',
                    });
                }
            } else if (line.startsWith('EMAIL')) {
                const emailMatch = line.match(/:(.*)/);
                const typeMatch = line.match(/type=([^;:]+)/i);
                if (emailMatch) {
                    parsed.emails.push({
                        email: emailMatch[1],
                        type: typeMatch ? typeMatch[1] : 'UNKNOWN',
                    });
                }
            } else if (line.startsWith('ORG:')) {
                parsed.organization = line.substring(4);
            } else if (line.startsWith('TITLE:')) {
                parsed.title = line.substring(6);
            } else if (line.startsWith('URL:')) {
                parsed.website = line.substring(4);
            } else if (line.startsWith('ADR')) {
                const addressMatch = line.match(/:(.*)/);
                if (addressMatch) {
                    parsed.address = addressMatch[1].replace(/;/g, ', ');
                }
            }
        }

        // Se não tiver name, usar fullName
        if (!parsed.name && parsed.fullName) {
            parsed.name = parsed.fullName;
        }

        return parsed;
    }

    /**
     * 🎯 Processa mensagem interativa (pagamento, botões, etc.)
     */
    async processInteractiveMessage(
        eventData: WebhookMessageEvent,
        preliminaryMessage: any,
    ): Promise<any> {
        try {
            this.logger.log('Processando mensagem interativa');

            if (preliminaryMessage.type === 'PAYMENT') {
                return await this.processPaymentMessage(eventData, preliminaryMessage);
            }

            // Outros tipos de mensagens interativas podem ser adicionados aqui
            this.logger.log(
                'Tipo de mensagem interativa não específico, mantendo como INTERACTIVE',
            );
            return preliminaryMessage;
        } catch (error) {
            this.logger.error('Erro ao processar mensagem interativa:', error);
            return {
                type: 'INTERACTIVE_ERROR',
                payload: {
                    error: error.message || 'Erro ao processar mensagem interativa',
                },
            };
        }
    }

    /**
     * 🎯 Processa mensagem de pagamento PIX
     */
    async processPaymentMessage(
        eventData: WebhookMessageEvent,
        preliminaryMessage: any,
    ): Promise<any> {
        try {
            this.logger.log('Processando mensagem de pagamento PIX');

            const buttonParamsJSON = preliminaryMessage.payload.buttonParamsJSON;
            let paymentData: PaymentInfo;

            try {
                paymentData = JSON.parse(buttonParamsJSON);
            } catch (parseError) {
                this.logger.error(
                    'Erro ao fazer parse do JSON de pagamento:',
                    parseError,
                );
                throw new Error('Dados de pagamento inválidos');
            }

            // Extrair informações do PIX
            const pixSetting = paymentData.payment_settings?.find(
                (setting) => setting.type === 'pix_static_code',
            );
            const cardSetting = paymentData.payment_settings?.find(
                (setting) => setting.type === 'cards',
            );

            // Calcular valor real (considerando offset)
            const calculateRealValue = (amount: {
                value: number;
                offset: number;
            }) => {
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

                    // Informações do PIX
                    pixInfo: pixSetting
                        ? {
                            merchantName: pixSetting.pix_static_code?.merchant_name,
                            pixKey: pixSetting.pix_static_code?.key,
                            keyType: pixSetting.pix_static_code?.key_type,
                        }
                        : null,

                    // Informações de cartão
                    cardInfo: cardSetting
                        ? {
                            enabled: cardSetting.cards?.enabled || false,
                        }
                        : null,

                    // Items do pedido
                    items:
                        paymentData.order.items?.map((item) => ({
                            retailerId: item.retailer_id,
                            name: item.name,
                            quantity: item.quantity,
                            amount: calculateRealValue(item.amount),
                        })) || [],

                    // Dados brutos para debug
                    rawData: paymentData,
                },
            };
        } catch (error) {
            this.logger.error('Erro ao processar mensagem de pagamento:', error);
            return {
                type: 'PAYMENT_ERROR',
                payload: {
                    error: error.message || 'Erro ao processar pagamento',
                },
            };
        }
    }
}
