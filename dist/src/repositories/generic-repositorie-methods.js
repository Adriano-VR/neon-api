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
exports.PrismaGenericRepository = exports.GenericRepositoryMethod = void 0;
class GenericRepositoryMethod {
}
exports.GenericRepositoryMethod = GenericRepositoryMethod;
class PrismaGenericRepository extends GenericRepositoryMethod {
    processRelationsForCreate(data) {
        const processedData = Object.assign({}, data);
        if (processedData.mcpServers && Array.isArray(processedData.mcpServers)) {
            processedData.mcpServers = {
                connect: processedData.mcpServers.map((id) => ({ id })),
            };
        }
        return processedData;
    }
    buildFindWithQuery(query) {
        const prismaQuery = {
            where: query.where || {},
            orderBy: query.orderBy || undefined,
            skip: query.skip || 0,
            take: query.take || undefined,
        };
        if (query && 'include' in query && query.include) {
            prismaQuery.include = query.include;
        }
        this.convertNumericValues(prismaQuery);
        const modelsWithoutDeletedAt = ['Workspace', 'Profile', 'WorkspaceMember'];
        console.log('🔍 Debug - entityName:', this.entityName);
        console.log('🔍 Debug - modelsWithoutDeletedAt:', modelsWithoutDeletedAt);
        console.log('🔍 Debug - includes:', modelsWithoutDeletedAt.includes(this.entityName));
        if (this.defaultInclude && !prismaQuery.include) {
            prismaQuery.include = this.defaultInclude;
        }
        if (query.orderBy) {
            prismaQuery.orderBy = query.orderBy;
        }
        if (query.take) {
            const takeValue = parseInt(query.take.toString());
            prismaQuery.take = isNaN(takeValue) ? undefined : takeValue;
        }
        if (query.skip) {
            const skipValue = parseInt(query.skip.toString());
            prismaQuery.skip = isNaN(skipValue) ? undefined : skipValue;
        }
        if (query.select) {
            delete prismaQuery.include;
            prismaQuery.select = query.select;
        }
        return prismaQuery;
    }
    convertNumericValues(obj) {
        if (!obj || typeof obj !== 'object')
            return;
        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                const value = obj[key];
                if (typeof value === 'string' &&
                    !isNaN(Number(value)) &&
                    ['take', 'skip'].includes(key)) {
                    obj[key] = parseInt(value);
                }
                else if (typeof value === 'object' && value !== null) {
                    this.convertNumericValues(value);
                }
            }
        }
    }
    buildCountQuery(query) {
        const prismaQuery = {};
        if (query === null || query === void 0 ? void 0 : query.where) {
            prismaQuery.where = query.where;
        }
        if (!prismaQuery.where) {
            prismaQuery.where = {};
        }
        const modelsWithoutDeletedAt = ['Workspace', 'Profile', 'WorkspaceMember'];
        return prismaQuery;
    }
    findWithQuery(query) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('🔍 GenericRepository - Query recebida:', JSON.stringify(query, null, 2));
            try {
                const prismaQuery = this.buildFindWithQuery(query);
                console.log('🔍 GenericRepository - Prisma query:', JSON.stringify(prismaQuery, null, 2));
                const queryToSend = Object.assign({}, prismaQuery);
                const entities = yield this.prisma[this.entityName].findMany(prismaQuery);
                console.log('✅ GenericRepository - Entidades encontradas:', entities);
                if (query.getCount) {
                    console.log('🔢 GenericRepository - Calculando count...');
                    const count = yield this.prisma[this.entityName].count({
                        where: prismaQuery.where,
                    });
                    console.log('🔢 GenericRepository - Count calculado:', count);
                    return { data: entities, count };
                }
                return entities;
            }
            catch (error) {
                console.error('❌ GenericRepository - Erro ao executar query:', error);
                console.error('❌ GenericRepository - Stack trace:', error.stack);
                throw error;
            }
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const prismaQuery = this.buildCountQuery(query);
            console.log({
                entity: this.entityName,
                originalQuery: query,
                prismaQuery,
            }, `count - ${this.entityName}`);
            const count = yield this.prisma[this.entityName].count(prismaQuery);
            return count;
        });
    }
    create(data) {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.entityName != 'Event') {
                console.log('🔧 GenericRepository - Criando com entityName:', this.entityName);
                console.log('🔧 GenericRepository - Dados recebidos:', data);
            }
            try {
                console.log('🔧 GenericRepository - Modelo Prisma:', this.entityName);
                console.log('🔧 GenericRepository - Verificando campos obrigatórios...');
                const processedData = this.processRelationsForCreate(data);
                if (this.entityName != 'Event') {
                    console.log(`🔧 GenericRepository - Dados processados para criação de ${this.entityName}:`, processedData);
                }
                const result = yield this.prisma[this.entityName].create({
                    data: processedData,
                });
                if (this.entityName != 'Event') {
                    console.log('✅ GenericRepository - Criado com sucesso:', result);
                }
                return result;
            }
            catch (error) {
                console.error(`❌ GenericRepository(${this.entityName}) - Erro ao criar:`, error);
                console.error(`❌ GenericRepository(${this.entityName}) - Detalhes do erro:`, {
                    code: error.code,
                    meta: error.meta,
                    message: error.message,
                });
                throw error;
            }
        });
    }
    createVectorFile(data) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            console.log('🔧 GenericRepository - Criando com entityName:', 'vector_file');
            console.log('🔧 GenericRepository - Dados recebidos:', data);
            try {
                console.log('🔧 GenericRepository - Modelo Prisma:', 'vector_file');
                console.log('🔧 GenericRepository - Verificando campos obrigatórios...');
                const storageId = ((_b = (_a = data.storage) === null || _a === void 0 ? void 0 : _a.connect) === null || _b === void 0 ? void 0 : _b.id) || data.storageId || null;
                const result = yield this.prisma.$queryRaw `
        INSERT INTO vector_file (id, name, meta_data, content, embedding, url, usage, "storageId")
        VALUES (
          gen_random_uuid()::text, 
          ${data.name || null}, 
          ${JSON.stringify(data.meta_data)}::jsonb, 
          ${data.content || 'N/A'}, 
          ${JSON.stringify(data.embedding)}::vector, 
          ${data.url || null},
          ${data.usage ? JSON.stringify(data.usage) : null}::jsonb,
          ${storageId}
        )
        RETURNING id, name, meta_data, content, embedding::text as embedding, "created_at", "updated_at", content_hash, url, usage, "storageId"
      `;
                console.log('✅ GenericRepository - Criado com sucesso:', result);
                return result;
            }
            catch (error) {
                console.error(`❌ GenericRepository(vector_file) - Erro ao criar:`, error);
                console.error(`❌ GenericRepository(vector_file) - Detalhes do erro:`, {
                    code: error.code,
                    meta: error.meta,
                    message: error.message,
                });
                throw error;
            }
        });
    }
    update(id, data, include) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log(`🔄 GenericRepository - Atualizando ${this.entityName}:`, id);
            console.log(`📦 GenericRepository - Dados:`, data);
            const result = yield this.prisma[this.entityName].update({
                where: {
                    id
                },
                data,
                include: include
            });
            console.log(`✅ GenericRepository - ${this.entityName} atualizado com sucesso:`, result);
            return result;
        });
    }
    delete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const modelsWithoutDeletedAt = ['Workspace', 'Profile', 'WorkspaceMember'];
            return this.prisma[this.entityName].delete({
                where: { id },
            });
        });
    }
    hardDelete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.prisma[this.entityName].delete({
                where: { id },
            });
        });
    }
    findAll() {
        return __awaiter(this, void 0, void 0, function* () {
            const modelsWithoutDeletedAt = ['Workspace', 'Profile', 'WorkspaceMember'];
            if (modelsWithoutDeletedAt.includes(this.entityName)) {
                return this.prisma[this.entityName].findMany();
            }
            else {
                return this.prisma[this.entityName].findMany({
                    where: { deletedAt: null },
                });
            }
        });
    }
    findById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = {
                where: { id },
            };
            if (this.defaultInclude) {
                query.include = this.defaultInclude;
            }
            return this.prisma[this.entityName].findUnique(query);
        });
    }
    findOne(where, query) {
        return __awaiter(this, void 0, void 0, function* () {
            const prismaQuery = {
                where,
            };
            if (query === null || query === void 0 ? void 0 : query.include) {
                prismaQuery.include = query.include;
            }
            else if (this.defaultInclude) {
                prismaQuery.include = this.defaultInclude;
            }
            if (query === null || query === void 0 ? void 0 : query.select) {
                delete prismaQuery.include;
                prismaQuery.select = query.select;
            }
            return this.prisma[this.entityName].findFirst(prismaQuery);
        });
    }
    findMany(where) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = {};
            if (where) {
                query.where = where;
            }
            return this.prisma[this.entityName].findMany(query);
        });
    }
    exists(where) {
        return __awaiter(this, void 0, void 0, function* () {
            const count = yield this.prisma[this.entityName].count({ where });
            return count > 0;
        });
    }
    createMany(data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.prisma[this.entityName].createMany({
                data,
            });
        });
    }
    updateMany(where, data) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.prisma[this.entityName].updateMany({
                where,
                data,
            });
        });
    }
    deleteMany(where) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.prisma[this.entityName].deleteMany({
                where,
            });
        });
    }
    findByUsername(username) {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.entityName !== 'Profile') {
                throw new Error('findByUsername está disponível apenas para o modelo Profile');
            }
            const result = yield this.prisma[this.entityName].findFirst({
                where: {
                    username,
                    deletedAt: null,
                },
            });
            return result;
        });
    }
    makeSlug(name) {
        const number = Math.floor(100000 + Math.random() * 900000);
        return (name
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-+|-+$/g, '') +
            '-' +
            number);
    }
    findBySlug(slug) {
        return this.prisma[this.entityName].findUnique({
            where: { slug },
            include: this.defaultInclude,
        });
    }
}
exports.PrismaGenericRepository = PrismaGenericRepository;
//# sourceMappingURL=generic-repositorie-methods.js.map