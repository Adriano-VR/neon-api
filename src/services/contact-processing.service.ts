import { Injectable, Logger } from '@nestjs/common';
import { Contact } from 'prisma/types';
import { ThreadMemberService } from 'src/api/thread_member/thread-member.service';
import { ContactService } from '../api/contact/contact.service';
import { ThreadService } from '../api/thread/thread.service';
import { LocalQueueService } from './local-queue.service';

export interface ContactCreationData {
    whatsappNumber: string;
    pushName: string;
    workspaceId: string;
    avatar?: string;
    messageId?: string; // ID único da mensagem
    timestamp?: number; // Timestamp da mensagem
    threadData: {
        context: string;
        responsable: any;
    };
}

export interface ContactCreationResult {
    contact: Contact;
    thread: any;
    threadMember: any;
}

/**
 * Serviço responsável por processar a criação de contatos de forma thread-safe
 * 
 * Princípios aplicados:
 * - Single Responsibility: Apenas gerencia criação de contatos
 * - Open/Closed: Extensível para novos tipos de processamento
 * - Dependency Inversion: Depende de abstrações, não implementações
 * - Clean Code: Métodos pequenos e com responsabilidades bem definidas
 */
@Injectable()
export class ContactProcessingService {
    private readonly logger = new Logger(ContactProcessingService.name);
    private readonly QUEUE_NAME = 'contact-creation';

    constructor(
        private readonly contactService: ContactService,
        private readonly threadService: ThreadService,
        private readonly threadMemberService: ThreadMemberService,
        private readonly localQueueService: LocalQueueService,
    ) { }

    /**
     * Processa a criação de um contato de forma thread-safe usando fila
     * Agora processa TODAS as mensagens, criando o contato apenas na primeira vez
     * 
     * @param data Dados para criação do contato
     * @returns Promise que resolve quando o contato for processado
     */
    async processContactCreation(data: ContactCreationData): Promise<ContactCreationResult> {
        // Chave única por mensagem (não por contato) para processar todas as mensagens
        const queueKey = this.generateQueueKey(data.whatsappNumber, data.workspaceId, data.messageId, data.timestamp);

        this.logger.debug(`Adicionando mensagem à fila de processamento: ${queueKey}`);

        return new Promise((resolve, reject) => {
            this.localQueueService.addTask(
                this.QUEUE_NAME,
                queueKey,
                data,
                async (taskData: ContactCreationData) => {
                    try {
                        const result = await this.processContactAndMessage(taskData);
                        resolve(result);
                        return result;
                    } catch (error) {
                        reject(error);
                        throw error;
                    }
                },
                3 // máximo 3 tentativas
            );
        });
    }

    /**
     * Busca um contato existente ou retorna null
     */
    async getExistingContact(whatsappNumber: string, workspaceId: string): Promise<Contact | null> {
        try {
            return await this.contactService.findByPhone(whatsappNumber, workspaceId);
        } catch (error) {
            this.logger.error(`Erro ao buscar contato existente: ${whatsappNumber}`, error);
            return null;
        }
    }

    /**
     * Gera uma chave única para a fila baseada na mensagem específica
     * Inclui timestamp Unix para garantir ordem cronológica
     */
    private generateQueueKey(whatsappNumber: string, workspaceId: string, messageId?: string, timestamp?: number): string {
        // Garantir que temos um timestamp Unix válido
        const unixTimestamp = timestamp || Date.now();

        // Preencher com zeros à esquerda para garantir ordem lexicográfica correta
        // Ex: 1726589800000 -> sempre 13 dígitos para Unix ms
        const paddedTimestamp = unixTimestamp.toString().padStart(13, '0');

        // Se temos ID da mensagem, incluir timestamp + ID para ordem cronológica
        if (messageId) {
            return `message:${paddedTimestamp}:${messageId}:${whatsappNumber}:${workspaceId}`;
        }

        // Fallback: timestamp + random para garantir unicidade e ordem
        const random = Math.random().toString(36).substr(2, 6);
        return `message:${paddedTimestamp}:${random}:${whatsappNumber}:${workspaceId}`;
    }

    /**
     * Processa uma mensagem específica, criando contato se necessário
     * Este método substitui createContactWithDependencies com foco em mensagens
     */
    private async processContactAndMessage(data: ContactCreationData): Promise<ContactCreationResult> {
        const { whatsappNumber, pushName, workspaceId, avatar, threadData, messageId } = data;

        this.logger.debug(`Processando mensagem ${messageId || 'sem-id'} do contato: ${whatsappNumber} no workspace ${workspaceId}`);

        // 1. Verificar se o contato já existe
        let contact = await this.getExistingContact(whatsappNumber, workspaceId);
        let thread: any;
        let threadMember: any;

        if (!contact) {
            // 2. Contato não existe - criar contato, thread e threadMember
            this.logger.debug(`Contato não existe, criando novo: ${whatsappNumber}`);

            try {
                const creationResult = await this.createContactWithDependencies({
                    whatsappNumber,
                    pushName,
                    workspaceId,
                    avatar,
                    threadData
                });

                contact = creationResult.contact;
                thread = creationResult.thread;
                threadMember = creationResult.threadMember;

                this.logger.debug(`Contato criado com sucesso: ${contact.id}`);

            } catch (error) {
                // Se deu erro (provavelmente constraint), tenta buscar o contato criado por outro processo
                if (this.isUniqueConstraintError(error)) {
                    this.logger.warn(`Constraint violada para ${whatsappNumber}, buscando contato existente`);
                    contact = await this.getExistingContact(whatsappNumber, workspaceId);

                    if (contact) {
                        thread = await this.findContactThread(contact.id);
                        threadMember = await this.findContactThreadMember(contact.id, thread?.id);
                        this.logger.debug(`Contato encontrado após constraint: ${contact.id}`);
                    } else {
                        this.logger.error(`Falha crítica: não foi possível criar nem encontrar contato para ${whatsappNumber}`);
                        throw error;
                    }
                } else {
                    throw error;
                }
            }
        } else {
            // 3. Contato já existe - buscar thread e threadMember
            this.logger.debug(`Contato já existe: ${contact.id}, buscando thread`);
            thread = await this.findContactThread(contact.id);
            threadMember = await this.findContactThreadMember(contact.id, thread?.id);
        }

        // 4. Aqui seria o local para processar a mensagem específica (criar dialog, etc.)
        // Por enquanto, apenas retornamos as informações do contato/thread

        this.logger.debug(`Mensagem ${messageId || 'sem-id'} processada com sucesso para contato ${contact.id}`);

        return {
            contact,
            thread,
            threadMember,
        };
    }

    /**
     * Cria o contato e suas dependências (thread, threadMember)
     * Este método é executado sequencialmente pela fila
     */
    private async createContactWithDependencies(data: ContactCreationData): Promise<ContactCreationResult> {
        const { whatsappNumber, pushName, workspaceId, avatar, threadData } = data;

        this.logger.debug(`Iniciando criação do contato: ${whatsappNumber} no workspace ${workspaceId}`);

        // 1. Verificar novamente se o contato já existe (double-check)
        const existingContact = await this.getExistingContact(whatsappNumber, workspaceId);
        if (existingContact) {
            this.logger.debug(`Contato já existe, retornando existente: ${existingContact.id}`);
            // Se o contato já existe, precisamos buscar a thread relacionada
            const thread = await this.findContactThread(existingContact.id);
            const threadMember = await this.findContactThreadMember(existingContact.id, thread?.id);

            return {
                contact: existingContact,
                thread,
                threadMember,
            };
        }

        try {
            // 2. Criar o contato
            const contact = await this.contactService.create({
                phone: whatsappNumber,
                name: pushName,
                workspaceId: workspaceId,
                photoUrl: avatar || undefined,
            });

            this.logger.debug(`Contato criado com sucesso: ${contact.id}`);

            // 3. Criar a thread
            const thread = await this.threadService.create({
                projectStageId: undefined,
                title: pushName,
                context: threadData.context,
                isArchived: false,
                isDeleted: false,
                isMuted: false,
                isPinned: false,
                responsable: threadData.responsable,
            });

            this.logger.debug(`Thread criada com sucesso: ${thread.id}`);

            // 4. Criar o threadMember
            const threadMember = await this.threadMemberService.create({
                entity: 'CONTACT',
                entityId: contact.id,
                threadId: thread.id,
                status: 'ACTIVE',
                metadata: {},
            });

            this.logger.debug(`ThreadMember criado com sucesso: ${threadMember.id}`);

            const result = {
                contact,
                thread,
                threadMember,
            };

            this.logger.debug(`Criação completa do contato ${contact.id} finalizada com sucesso`);
            return result;

        } catch (error) {
            this.logger.error(`Erro ao criar contato ${whatsappNumber}:`, error);

            // Se for erro de constraint (contato duplicado), tenta buscar o existente
            if (this.isUniqueConstraintError(error)) {
                this.logger.warn(`Constraint violada para ${whatsappNumber}, buscando contato existente`);
                const existingContact = await this.getExistingContact(whatsappNumber, workspaceId);
                if (existingContact) {
                    const thread = await this.findContactThread(existingContact.id);
                    const threadMember = await this.findContactThreadMember(existingContact.id, thread?.id);

                    return {
                        contact: existingContact,
                        thread,
                        threadMember,
                    };
                }
            }

            throw error;
        }
    }

    /**
     * Verifica se o erro é de constraint de unicidade
     */
    private isUniqueConstraintError(error: any): boolean {
        return (
            error?.code === 'P2002' || // Prisma unique constraint error
            error?.constraint?.includes('unique') ||
            error?.message?.toLowerCase().includes('unique') ||
            error?.message?.toLowerCase().includes('duplicate')
        );
    }

    /**
     * Busca a thread associada a um contato
     */
    private async findContactThread(contactId: string): Promise<any> {
        try {
            // Aqui você implementaria a lógica para buscar a thread do contato
            // Isso depende de como as threads estão relacionadas aos contatos no seu sistema
            return null; // Placeholder
        } catch (error) {
            this.logger.error(`Erro ao buscar thread do contato ${contactId}:`, error);
            return null;
        }
    }

    /**
     * Busca o threadMember associado a um contato e thread
     */
    private async findContactThreadMember(contactId: string, threadId?: string): Promise<any> {
        try {
            if (!threadId) return null;
            // Aqui você implementaria a lógica para buscar o threadMember
            return null; // Placeholder
        } catch (error) {
            this.logger.error(`Erro ao buscar threadMember do contato ${contactId}:`, error);
            return null;
        }
    }

    /**
     * Retorna o status da fila de processamento de contatos
     */
    getProcessingStatus(): { pending: number; processing: boolean; tasks: any[] } {
        const status = this.localQueueService.getQueueStatus();
        return status[this.QUEUE_NAME] || { pending: 0, processing: false, tasks: [] };
    }

    /**
     * Retorna estatísticas detalhadas da fila de contatos
     */
    getDetailedStats() {
        const queueStats = this.localQueueService.getQueueStats();
        const queueStatus = this.localQueueService.getQueueStatus();

        return {
            general: queueStats,
            contactQueue: queueStatus[this.QUEUE_NAME] || { pending: 0, processing: false, tasks: [] },
            allQueues: queueStatus
        };
    }

    /**
     * Limpa a fila de processamento (usado para testes/debug)
     */
    clearProcessingQueue(): void {
        this.localQueueService.clearQueue(this.QUEUE_NAME);
        this.logger.debug('Fila de processamento de contatos limpa');
    }
}