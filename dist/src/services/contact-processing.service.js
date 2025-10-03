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
var ContactProcessingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactProcessingService = void 0;
const common_1 = require("@nestjs/common");
const thread_member_service_1 = require("../api/thread_member/thread-member.service");
const contact_service_1 = require("../api/contact/contact.service");
const thread_service_1 = require("../api/thread/thread.service");
const local_queue_service_1 = require("./local-queue.service");
let ContactProcessingService = ContactProcessingService_1 = class ContactProcessingService {
    constructor(contactService, threadService, threadMemberService, localQueueService) {
        this.contactService = contactService;
        this.threadService = threadService;
        this.threadMemberService = threadMemberService;
        this.localQueueService = localQueueService;
        this.logger = new common_1.Logger(ContactProcessingService_1.name);
        this.QUEUE_NAME = 'contact-creation';
    }
    processContactCreation(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const queueKey = this.generateQueueKey(data.whatsappNumber, data.workspaceId, data.messageId, data.timestamp);
            this.logger.debug(`Adicionando mensagem à fila de processamento: ${queueKey}`);
            return new Promise((resolve, reject) => {
                this.localQueueService.addTask(this.QUEUE_NAME, queueKey, data, (taskData) => __awaiter(this, void 0, void 0, function* () {
                    try {
                        const result = yield this.processContactAndMessage(taskData);
                        resolve(result);
                        return result;
                    }
                    catch (error) {
                        reject(error);
                        throw error;
                    }
                }), 3);
            });
        });
    }
    getExistingContact(whatsappNumber, workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield this.contactService.findByPhone(whatsappNumber, workspaceId);
            }
            catch (error) {
                this.logger.error(`Erro ao buscar contato existente: ${whatsappNumber}`, error);
                return null;
            }
        });
    }
    generateQueueKey(whatsappNumber, workspaceId, messageId, timestamp) {
        const unixTimestamp = timestamp || Date.now();
        const paddedTimestamp = unixTimestamp.toString().padStart(13, '0');
        if (messageId) {
            return `message:${paddedTimestamp}:${messageId}:${whatsappNumber}:${workspaceId}`;
        }
        const random = Math.random().toString(36).substr(2, 6);
        return `message:${paddedTimestamp}:${random}:${whatsappNumber}:${workspaceId}`;
    }
    processContactAndMessage(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const { whatsappNumber, pushName, workspaceId, avatar, threadData, messageId } = data;
            this.logger.debug(`Processando mensagem ${messageId || 'sem-id'} do contato: ${whatsappNumber} no workspace ${workspaceId}`);
            let contact = yield this.getExistingContact(whatsappNumber, workspaceId);
            let thread;
            let threadMember;
            if (!contact) {
                this.logger.debug(`Contato não existe, criando novo: ${whatsappNumber}`);
                try {
                    const creationResult = yield this.createContactWithDependencies({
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
                }
                catch (error) {
                    if (this.isUniqueConstraintError(error)) {
                        this.logger.warn(`Constraint violada para ${whatsappNumber}, buscando contato existente`);
                        contact = yield this.getExistingContact(whatsappNumber, workspaceId);
                        if (contact) {
                            thread = yield this.findContactThread(contact.id);
                            threadMember = yield this.findContactThreadMember(contact.id, thread === null || thread === void 0 ? void 0 : thread.id);
                            this.logger.debug(`Contato encontrado após constraint: ${contact.id}`);
                        }
                        else {
                            this.logger.error(`Falha crítica: não foi possível criar nem encontrar contato para ${whatsappNumber}`);
                            throw error;
                        }
                    }
                    else {
                        throw error;
                    }
                }
            }
            else {
                this.logger.debug(`Contato já existe: ${contact.id}, buscando thread`);
                thread = yield this.findContactThread(contact.id);
                threadMember = yield this.findContactThreadMember(contact.id, thread === null || thread === void 0 ? void 0 : thread.id);
            }
            this.logger.debug(`Mensagem ${messageId || 'sem-id'} processada com sucesso para contato ${contact.id}`);
            return {
                contact,
                thread,
                threadMember,
            };
        });
    }
    createContactWithDependencies(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const { whatsappNumber, pushName, workspaceId, avatar, threadData } = data;
            this.logger.debug(`Iniciando criação do contato: ${whatsappNumber} no workspace ${workspaceId}`);
            const existingContact = yield this.getExistingContact(whatsappNumber, workspaceId);
            if (existingContact) {
                this.logger.debug(`Contato já existe, retornando existente: ${existingContact.id}`);
                const thread = yield this.findContactThread(existingContact.id);
                const threadMember = yield this.findContactThreadMember(existingContact.id, thread === null || thread === void 0 ? void 0 : thread.id);
                return {
                    contact: existingContact,
                    thread,
                    threadMember,
                };
            }
            try {
                const contact = yield this.contactService.create({
                    phone: whatsappNumber,
                    name: pushName,
                    workspaceId: workspaceId,
                    photoUrl: avatar || undefined,
                });
                this.logger.debug(`Contato criado com sucesso: ${contact.id}`);
                const thread = yield this.threadService.create({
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
                const threadMember = yield this.threadMemberService.create({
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
            }
            catch (error) {
                this.logger.error(`Erro ao criar contato ${whatsappNumber}:`, error);
                if (this.isUniqueConstraintError(error)) {
                    this.logger.warn(`Constraint violada para ${whatsappNumber}, buscando contato existente`);
                    const existingContact = yield this.getExistingContact(whatsappNumber, workspaceId);
                    if (existingContact) {
                        const thread = yield this.findContactThread(existingContact.id);
                        const threadMember = yield this.findContactThreadMember(existingContact.id, thread === null || thread === void 0 ? void 0 : thread.id);
                        return {
                            contact: existingContact,
                            thread,
                            threadMember,
                        };
                    }
                }
                throw error;
            }
        });
    }
    isUniqueConstraintError(error) {
        var _a, _b, _c;
        return ((error === null || error === void 0 ? void 0 : error.code) === 'P2002' ||
            ((_a = error === null || error === void 0 ? void 0 : error.constraint) === null || _a === void 0 ? void 0 : _a.includes('unique')) ||
            ((_b = error === null || error === void 0 ? void 0 : error.message) === null || _b === void 0 ? void 0 : _b.toLowerCase().includes('unique')) ||
            ((_c = error === null || error === void 0 ? void 0 : error.message) === null || _c === void 0 ? void 0 : _c.toLowerCase().includes('duplicate')));
    }
    findContactThread(contactId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return null;
            }
            catch (error) {
                this.logger.error(`Erro ao buscar thread do contato ${contactId}:`, error);
                return null;
            }
        });
    }
    findContactThreadMember(contactId, threadId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (!threadId)
                    return null;
                return null;
            }
            catch (error) {
                this.logger.error(`Erro ao buscar threadMember do contato ${contactId}:`, error);
                return null;
            }
        });
    }
    getProcessingStatus() {
        const status = this.localQueueService.getQueueStatus();
        return status[this.QUEUE_NAME] || { pending: 0, processing: false, tasks: [] };
    }
    getDetailedStats() {
        const queueStats = this.localQueueService.getQueueStats();
        const queueStatus = this.localQueueService.getQueueStatus();
        return {
            general: queueStats,
            contactQueue: queueStatus[this.QUEUE_NAME] || { pending: 0, processing: false, tasks: [] },
            allQueues: queueStatus
        };
    }
    clearProcessingQueue() {
        this.localQueueService.clearQueue(this.QUEUE_NAME);
        this.logger.debug('Fila de processamento de contatos limpa');
    }
};
exports.ContactProcessingService = ContactProcessingService;
exports.ContactProcessingService = ContactProcessingService = ContactProcessingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [contact_service_1.ContactService,
        thread_service_1.ThreadService,
        thread_member_service_1.ThreadMemberService,
        local_queue_service_1.LocalQueueService])
], ContactProcessingService);
//# sourceMappingURL=contact-processing.service.js.map