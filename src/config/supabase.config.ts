import { createClient } from '@supabase/supabase-js';
import { ConfigService } from '@nestjs/config';

export const createSupabaseClient = (configService: ConfigService) => {
  const supabaseUrl = configService.get<string>('SUPABASE_URL');
  const supabaseAnonKey = configService.get<string>('SUPABASE_ANON_KEY');

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error(
      '🚨 Erro: Variáveis de ambiente do Supabase não configuradas!',
    );
    console.error(
      '📝 Certifique-se de configurar SUPABASE_URL e SUPABASE_ANON_KEY',
    );
    throw new Error('Supabase configuration missing');
  }

  console.log('🔗 Conectando ao Supabase...');
  console.log('🌐 URL:', supabaseUrl);
  console.log('✅ Cliente Supabase criado com sucesso!');

  return createClient(supabaseUrl, supabaseAnonKey);
};

export const createSupabaseAdminClient = (configService: ConfigService) => {
  const supabaseUrl = configService.get<string>('SUPABASE_URL');
  const supabaseServiceRoleKey = configService.get<string>(
    'SUPABASE_SERVICE_ROLE_KEY',
  );

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    console.error(
      '🚨 Erro: Variáveis de ambiente do Supabase Admin não configuradas!',
    );
    console.error(
      '📝 Certifique-se de configurar SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY',
    );
    throw new Error('Supabase admin configuration missing');
  }

  console.log('🔐 Criando cliente Supabase Admin...');
  console.log('✅ Cliente Supabase Admin criado com sucesso!');

  return createClient(supabaseUrl, supabaseServiceRoleKey);
};
