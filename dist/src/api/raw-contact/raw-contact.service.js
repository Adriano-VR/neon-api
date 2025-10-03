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
var RawContactService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RawContactService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const query_parser_service_1 = require("../../query-parser/query-parser.service");
const generic_repositorie_methods_1 = require("../../repositories/generic-repositorie-methods");
let RawContactService = RawContactService_1 = class RawContactService {
    constructor(rawContactRepository, queryParserService, prisma) {
        this.rawContactRepository = rawContactRepository;
        this.queryParserService = queryParserService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(RawContactService_1.name);
    }
    create(createRawContactDto, currentUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`Creating raw contact: ${createRawContactDto.name}`);
                const workspace = yield this.prisma.workspace.findFirst({
                    where: {
                        id: createRawContactDto.workspaceId,
                        members: {
                            some: {
                                profileId: currentUserId,
                            },
                        },
                    },
                });
                if (!workspace) {
                    throw new Error('Workspace não encontrado ou usuário sem acesso');
                }
                if (createRawContactDto.email) {
                    const existingContact = yield this.prisma.rawContact.findFirst({
                        where: {
                            email: createRawContactDto.email,
                            workspaceId: createRawContactDto.workspaceId,
                            deletedAt: null,
                        },
                    });
                    if (existingContact) {
                        throw new Error('Já existe um contato com este email neste workspace');
                    }
                }
                if (createRawContactDto.placeId) {
                    const existingPlaceId = yield this.prisma.rawContact.findFirst({
                        where: {
                            placeId: createRawContactDto.placeId,
                            deletedAt: null,
                        },
                    });
                    if (existingPlaceId) {
                        throw new Error('Já existe um contato com este Place ID');
                    }
                }
                const rawContact = yield this.rawContactRepository.create(Object.assign(Object.assign({}, createRawContactDto), { lastContact: createRawContactDto.lastContact || null, nextFollowUp: createRawContactDto.nextFollowUp || null }));
                this.logger.log(`Raw contact created successfully: ${rawContact.id}`);
                return rawContact;
            }
            catch (error) {
                this.logger.error(`Error creating raw contact: ${error.message}`, error.stack);
                throw error;
            }
        });
    }
    findAll(query) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log('Finding all raw contacts');
                const parsedQuery = this.queryParserService.parseQuery(query);
                return yield this.rawContactRepository.findWithQuery(parsedQuery);
            }
            catch (error) {
                this.logger.error(`Error finding raw contacts: ${error.message}`, error.stack);
                throw error;
            }
        });
    }
    findOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`Finding raw contact: ${id}`);
                const rawContact = yield this.rawContactRepository.findById(id);
                if (!rawContact) {
                    throw new Error('Raw contact não encontrado');
                }
                return rawContact;
            }
            catch (error) {
                this.logger.error(`Error finding raw contact: ${error.message}`, error.stack);
                throw error;
            }
        });
    }
    findByEmail(email) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`Finding raw contact by email: ${email}`);
                const rawContact = yield this.prisma.rawContact.findFirst({
                    where: {
                        email,
                        deletedAt: null,
                    },
                });
                if (!rawContact) {
                    throw new Error('Raw contact não encontrado');
                }
                return rawContact;
            }
            catch (error) {
                this.logger.error(`Error finding raw contact by email: ${error.message}`, error.stack);
                throw error;
            }
        });
    }
    update(id, updateRawContactDto) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`Updating raw contact: ${id}`);
                const existingContact = yield this.rawContactRepository.findOne({ id });
                if (!existingContact) {
                    throw new Error('Raw contact não encontrado');
                }
                if (updateRawContactDto.email &&
                    updateRawContactDto.email !== existingContact.email) {
                    const duplicateContact = yield this.prisma.rawContact.findFirst({
                        where: {
                            email: updateRawContactDto.email,
                            workspaceId: existingContact.workspaceId,
                            id: { not: id },
                            deletedAt: null,
                        },
                    });
                    if (duplicateContact) {
                        throw new Error('Já existe outro contato com este email neste workspace');
                    }
                }
                if (updateRawContactDto.placeId &&
                    updateRawContactDto.placeId !== existingContact.placeId) {
                    const duplicatePlaceId = yield this.prisma.rawContact.findFirst({
                        where: {
                            placeId: updateRawContactDto.placeId,
                            id: { not: id },
                            deletedAt: null,
                        },
                    });
                    if (duplicatePlaceId) {
                        throw new Error('Já existe outro contato com este Place ID');
                    }
                }
                const updatedContact = yield this.rawContactRepository.update(id, Object.assign(Object.assign({}, updateRawContactDto), { lastContact: updateRawContactDto.lastContact || null, nextFollowUp: updateRawContactDto.nextFollowUp || null }));
                this.logger.log(`Raw contact updated successfully: ${id}`);
                return updatedContact;
            }
            catch (error) {
                this.logger.error(`Error updating raw contact: ${error.message}`, error.stack);
                throw error;
            }
        });
    }
    remove(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`Soft deleting raw contact: ${id}`);
                return yield this.rawContactRepository.update(id, {
                    deletedAt: new Date(),
                });
            }
            catch (error) {
                this.logger.error(`Error soft deleting raw contact: ${error.message}`, error.stack);
                throw error;
            }
        });
    }
    hardDelete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log(`Hard deleting raw contact: ${id}`);
                return yield this.rawContactRepository.delete(id);
            }
            catch (error) {
                this.logger.error(`Error hard deleting raw contact: ${error.message}`, error.stack);
                throw error;
            }
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log('Counting raw contacts');
                const parsedQuery = this.queryParserService.parseQuery(query);
                return yield this.rawContactRepository.count(parsedQuery);
            }
            catch (error) {
                this.logger.error(`Error counting raw contacts: ${error.message}`, error.stack);
                throw error;
            }
        });
    }
    exists(where) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.logger.log('Checking if raw contact exists');
                return yield this.rawContactRepository.exists(where);
            }
            catch (error) {
                this.logger.error(`Error checking raw contact existence: ${error.message}`, error.stack);
                throw error;
            }
        });
    }
};
exports.RawContactService = RawContactService;
exports.RawContactService = RawContactService = RawContactService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [generic_repositorie_methods_1.GenericRepositoryMethod,
        query_parser_service_1.QueryParserService,
        prisma_service_1.PrismaService])
], RawContactService);
//# sourceMappingURL=raw-contact.service.js.map