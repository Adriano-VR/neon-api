import { ConfigService } from '@nestjs/config';

export interface NeonAuthConfig {
  projectId: string;
  secretKey: string;
  publicKey: string;
  baseUrl: string;
}

export const createNeonAuthConfig = (configService: ConfigService): NeonAuthConfig => {
  const projectId = configService.get<string>('NEON_AUTH_PROJECT_ID');
  const secretKey = configService.get<string>('NEON_AUTH_SECRET_KEY');
  const publicKey = configService.get<string>('NEON_AUTH_PUBLIC_KEY');
  const baseUrl = configService.get<string>('NEON_AUTH_BASE_URL', 'https://auth.neon.tech');

  // Usar valores mock se as configurações não estiverem disponíveis
  const mockProjectId = projectId || 'mock-project-id';
  const mockSecretKey = secretKey || 'mock-secret-key';
  const mockPublicKey = publicKey || 'mock-public-key';

  console.log('🔐 [Neon Auth] Configuração inicializada:', {
    projectId: projectId ? 'Presente' : 'Mock',
    secretKey: secretKey ? 'Presente' : 'Mock',
    publicKey: publicKey ? 'Presente' : 'Mock',
    baseUrl,
  });

  if (!projectId || !secretKey || !publicKey) {
    console.warn('⚠️ [Neon Auth] Usando configurações mock - configure as variáveis de ambiente para produção');
    console.warn('📝 [Neon Auth] Adicione as seguintes variáveis ao seu .env:');
    console.warn('   NEON_AUTH_PROJECT_ID=seu_project_id_aqui');
    console.warn('   NEON_AUTH_SECRET_KEY=seu_secret_key_aqui');
    console.warn('   NEON_AUTH_PUBLIC_KEY=seu_public_key_aqui');
  }

  return {
    projectId: mockProjectId,
    secretKey: mockSecretKey,
    publicKey: mockPublicKey,
    baseUrl,
  };
};
