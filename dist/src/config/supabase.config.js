"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createSupabaseAdminClient = exports.createSupabaseClient = void 0;
const supabase_js_1 = require("@supabase/supabase-js");
const createSupabaseClient = (configService) => {
    const supabaseUrl = configService.get('SUPABASE_URL');
    const supabaseAnonKey = configService.get('SUPABASE_ANON_KEY');
    if (!supabaseUrl || !supabaseAnonKey) {
        console.error('🚨 Erro: Variáveis de ambiente do Supabase não configuradas!');
        console.error('📝 Certifique-se de configurar SUPABASE_URL e SUPABASE_ANON_KEY');
        throw new Error('Supabase configuration missing');
    }
    console.log('🔗 Conectando ao Supabase...');
    console.log('🌐 URL:', supabaseUrl);
    console.log('✅ Cliente Supabase criado com sucesso!');
    return (0, supabase_js_1.createClient)(supabaseUrl, supabaseAnonKey);
};
exports.createSupabaseClient = createSupabaseClient;
const createSupabaseAdminClient = (configService) => {
    const supabaseUrl = configService.get('SUPABASE_URL');
    const supabaseServiceRoleKey = configService.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !supabaseServiceRoleKey) {
        console.error('🚨 Erro: Variáveis de ambiente do Supabase Admin não configuradas!');
        console.error('📝 Certifique-se de configurar SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY');
        throw new Error('Supabase admin configuration missing');
    }
    console.log('🔐 Criando cliente Supabase Admin...');
    console.log('✅ Cliente Supabase Admin criado com sucesso!');
    return (0, supabase_js_1.createClient)(supabaseUrl, supabaseServiceRoleKey);
};
exports.createSupabaseAdminClient = createSupabaseAdminClient;
//# sourceMappingURL=supabase.config.js.map