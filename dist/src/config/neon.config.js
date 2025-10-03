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
exports.getNeonDevelopmentConfig = exports.testNeonUuidPower = exports.validateNeonExtensions = exports.createNeonConfig = void 0;
const createNeonConfig = (configService) => {
    const databaseUrl = configService.get('DATABASE_URL');
    const directUrl = configService.get('DIRECT_URL');
    if (!databaseUrl) {
        console.error('🚨 Erro: DATABASE_URL não configurada para Neon!');
        throw new Error('Neon DATABASE_URL configuration missing');
    }
    console.log('🔗 Conectando ao Neon Database...');
    console.log('🌐 URL:', databaseUrl.replace(/:[^:@]*@/, ':***@'));
    console.log('✅ Configuração Neon carregada com sucesso!');
    return {
        databaseUrl,
        directUrl,
        connectionPooling: true,
        branching: configService.get('NEON_BRANCH') || 'main',
        maxConnections: configService.get('NEON_MAX_CONNECTIONS') || 10,
        connectionTimeout: configService.get('NEON_CONNECTION_TIMEOUT') || 5000,
    };
};
exports.createNeonConfig = createNeonConfig;
const validateNeonExtensions = (prisma) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        console.log('🔍 Verificando extensões do Neon...');
        const pgcryptoResult = yield prisma.$queryRaw `
      SELECT * FROM pg_extension WHERE extname = 'pgcrypto';
    `;
        const vectorResult = yield prisma.$queryRaw `
      SELECT * FROM pg_extension WHERE extname = 'vector';
    `;
        if (pgcryptoResult.length === 0) {
            console.warn('⚠️ Extensão pgcrypto não encontrada. Execute: CREATE EXTENSION "pgcrypto";');
        }
        else {
            console.log('✅ Extensão pgcrypto disponível');
        }
        if (vectorResult.length === 0) {
            console.warn('⚠️ Extensão vector não encontrada. Execute: CREATE EXTENSION vector;');
        }
        else {
            console.log('✅ Extensão vector disponível');
        }
        try {
            const uuidTest = yield prisma.$queryRaw `
        SELECT gen_random_uuid() as test_uuid;
      `;
            console.log('✅ Função gen_random_uuid() funcionando corretamente');
        }
        catch (error) {
            console.error('❌ Erro ao testar gen_random_uuid():', error.message);
        }
        console.log('🎉 Verificação de extensões concluída!');
    }
    catch (error) {
        console.error('❌ Erro ao verificar extensões:', error);
        throw error;
    }
});
exports.validateNeonExtensions = validateNeonExtensions;
const testNeonUuidPower = (prisma) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        console.log('🧪 Testando poder do UUID com pgcrypto...');
        const uuid1 = yield prisma.$queryRaw `
      SELECT gen_random_uuid() as uuid1;
    `;
        console.log('✅ UUID gerado:', uuid1[0].uuid1);
        const multipleUuids = yield prisma.$queryRaw `
      SELECT gen_random_uuid() as uuid FROM generate_series(1, 5);
    `;
        console.log('✅ Múltiplos UUIDs gerados:', multipleUuids.length);
        const uniqueCheck = yield prisma.$queryRaw `
      SELECT COUNT(DISTINCT gen_random_uuid()) as unique_count 
      FROM generate_series(1, 100);
    `;
        const uniqueCount = uniqueCheck[0].unique_count;
        console.log(`✅ Unicidade testada: ${uniqueCount}/100 UUIDs únicos`);
        const startTime = Date.now();
        yield prisma.$queryRaw `
      SELECT gen_random_uuid() FROM generate_series(1, 1000);
    `;
        const duration = Date.now() - startTime;
        console.log(`⚡ Performance: 1000 UUIDs gerados em ${duration}ms`);
        console.log('🎉 Teste do poder UUID concluído com sucesso!');
        return true;
    }
    catch (error) {
        console.error('❌ Erro ao testar poder UUID:', error);
        return false;
    }
});
exports.testNeonUuidPower = testNeonUuidPower;
const getNeonDevelopmentConfig = () => ({
    branch: process.env.NEON_BRANCH || 'main',
    debug: process.env.NODE_ENV === 'development',
    logQueries: process.env.NODE_ENV === 'development',
    uuidConfig: {
        provider: 'pgcrypto',
        function: 'gen_random_uuid()',
        performance: 'high',
        uniqueness: 'guaranteed',
    },
});
exports.getNeonDevelopmentConfig = getNeonDevelopmentConfig;
//# sourceMappingURL=neon.config.js.map