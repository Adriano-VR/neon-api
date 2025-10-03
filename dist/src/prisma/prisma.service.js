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
var PrismaService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const neon_config_1 = require("../config/neon.config");
let PrismaService = PrismaService_1 = class PrismaService extends client_1.PrismaClient {
    constructor() {
        super({
            log: ['error', 'warn'],
            datasources: {
                db: {
                    url: process.env.DATABASE_URL,
                },
            },
        });
        this.logger = new common_1.Logger(PrismaService_1.name);
        this.maxRetries = 10;
        this.retryDelayMs = 5000;
    }
    onModuleInit() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            yield this.connectWithRetry();
            if ((_a = process.env.DATABASE_URL) === null || _a === void 0 ? void 0 : _a.includes('neon.tech')) {
                try {
                    yield (0, neon_config_1.validateNeonExtensions)(this);
                    this.logger.log('✅ Extensões do Neon validadas com sucesso!');
                }
                catch (error) {
                    this.logger.warn('⚠️ Aviso: Erro ao validar extensões do Neon:', error.message);
                }
            }
        });
    }
    connectWithRetry() {
        return __awaiter(this, arguments, void 0, function* (attempt = 1) {
            try {
                this.logger.log(`🔗 Tentativa ${attempt}/${this.maxRetries} - Conectando ao banco de dados...`);
                yield this.$connect();
                this.logger.log('✅ Conectado ao banco de dados com sucesso!');
            }
            catch (error) {
                this.logger.error(`❌ Erro na tentativa ${attempt}/${this.maxRetries}:`, error.message);
                if (attempt >= this.maxRetries) {
                    this.logger.error('🚨 Máximo de tentativas de conexão atingido. Falha ao conectar ao banco de dados.');
                    throw error;
                }
                this.logger.log(`⏳ Aguardando ${this.retryDelayMs}ms antes da próxima tentativa...`);
                yield this.sleep(this.retryDelayMs);
                return this.connectWithRetry(attempt + 1);
            }
        });
    }
    sleep(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
    onModuleDestroy() {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.$disconnect();
        });
    }
    healthCheck() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.$queryRaw `SELECT 1`;
                return true;
            }
            catch (error) {
                this.logger.error('❌ Erro no health check do banco:', error.message);
                return false;
            }
        });
    }
};
exports.PrismaService = PrismaService;
exports.PrismaService = PrismaService = PrismaService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], PrismaService);
//# sourceMappingURL=prisma.service.js.map