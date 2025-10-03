-- ===========================================
-- Script de Configuração: Extensões Neon
-- ===========================================
-- Execute este script no Neon Console ou via psql
-- para configurar as extensões necessárias

-- 1. Extensão UUID-OSSP (para geração de UUIDs)
-- Necessária para campos @id @default(uuid())
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Extensão Vector (para embeddings)
-- Necessária para campos de embedding e busca vetorial
CREATE EXTENSION IF NOT EXISTS "vector";

-- 3. Verificar se as extensões foram instaladas
SELECT 
    extname as "Extensão",
    extversion as "Versão",
    extnamespace::regnamespace as "Schema"
FROM pg_extension 
WHERE extname IN ('uuid-ossp', 'vector')
ORDER BY extname;

-- 4. Verificar permissões
SELECT 
    has_database_privilege(current_user, current_database(), 'CREATE') as "Pode criar extensões",
    has_database_privilege(current_user, current_database(), 'USAGE') as "Pode usar extensões";

-- ===========================================
-- Configurações Adicionais (Opcionais)
-- ===========================================

-- Configurar parâmetros de performance para vector
-- ALTER SYSTEM SET shared_preload_libraries = 'vector';
-- ALTER SYSTEM SET max_parallel_workers_per_gather = 4;

-- Verificar configurações atuais
SHOW shared_preload_libraries;
SHOW max_parallel_workers_per_gather;

-- ===========================================
-- Teste das Extensões
-- ===========================================

-- Teste UUID-OSSP
SELECT 
    'UUID-OSSP' as "Teste",
    uuid_generate_v4() as "UUID Gerado",
    '✅ Funcionando' as "Status";

-- Teste Vector (se disponível)
-- SELECT 
--     'Vector' as "Teste",
--     '[1,2,3]'::vector as "Vetor de Teste",
--     '✅ Funcionando' as "Status";

-- ===========================================
-- Informações do Sistema
-- ===========================================

-- Versão do PostgreSQL
SELECT version() as "Versão PostgreSQL";

-- Informações do banco
SELECT 
    current_database() as "Banco de Dados",
    current_user as "Usuário Atual",
    inet_server_addr() as "Endereço do Servidor",
    inet_server_port() as "Porta do Servidor";

-- ===========================================
-- Comandos de Troubleshooting
-- ===========================================

-- Se houver problemas com as extensões:

-- 1. Verificar se o usuário tem permissões
-- GRANT CREATE ON DATABASE neondb TO current_user;

-- 2. Verificar se as extensões estão disponíveis
-- SELECT * FROM pg_available_extensions WHERE name IN ('uuid-ossp', 'vector');

-- 3. Recarregar configurações (se necessário)
-- SELECT pg_reload_conf();

-- 4. Verificar logs de erro
-- SELECT * FROM pg_stat_database WHERE datname = current_database();



