import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function setupPlanLimits() {
  console.log('🚀 Configurando limites de planos...');

  try {
    // Plano Básico (exemplo)
    const basicProduct = await prisma.product.findFirst({
      where: { slug: 'basic-plan' }
    });

    if (basicProduct) {
      await prisma.planLimits.upsert({
        where: { productId: basicProduct.id },
        update: {
          monthlyTokenLimit: 50000,      // 50k tokens por mês
          dailyTokenLimit: 2000,         // 2k tokens por dia
          maxTokensPerRequest: 4000,     // Máximo 4k tokens por requisição
          maxUsersPerWorkspace: 5,       // Máximo 5 usuários
          requestsPerMinute: 10,         // 10 requisições por minuto
          requestsPerHour: 100,          // 100 requisições por hora
          allowedModels: ['gpt-3.5-turbo', 'claude-3-haiku'],
          allowedProviders: ['openai', 'anthropic'],
          features: {
            advancedAnalytics: false,
            prioritySupport: false,
            customCredentials: false,
          },
        },
        create: {
          productId: basicProduct.id,
          monthlyTokenLimit: 50000,
          dailyTokenLimit: 2000,
          maxTokensPerRequest: 4000,
          maxUsersPerWorkspace: 5,
          requestsPerMinute: 10,
          requestsPerHour: 100,
          allowedModels: ['gpt-3.5-turbo', 'claude-3-haiku'],
          allowedProviders: ['openai', 'anthropic'],
          features: {
            advancedAnalytics: false,
            prioritySupport: false,
            customCredentials: false,
          },
        },
      });
      console.log('✅ Limites do plano básico configurados');
    }

    // Plano Pro (exemplo)
    const proProduct = await prisma.product.findFirst({
      where: { slug: 'pro-plan' }
    });

    if (proProduct) {
      await prisma.planLimits.upsert({
        where: { productId: proProduct.id },
        update: {
          monthlyTokenLimit: 200000,     // 200k tokens por mês
          dailyTokenLimit: 8000,         // 8k tokens por dia
          maxTokensPerRequest: 8000,     // Máximo 8k tokens por requisição
          maxUsersPerWorkspace: 20,      // Máximo 20 usuários
          requestsPerMinute: 30,         // 30 requisições por minuto
          requestsPerHour: 500,          // 500 requisições por hora
          allowedModels: [
            'gpt-3.5-turbo',
            'gpt-4',
            'claude-3-haiku',
            'claude-3-sonnet',
          ],
          allowedProviders: ['openai', 'anthropic'],
          features: {
            advancedAnalytics: true,
            prioritySupport: true,
            customCredentials: false,
          },
        },
        create: {
          productId: proProduct.id,
          monthlyTokenLimit: 200000,
          dailyTokenLimit: 8000,
          maxTokensPerRequest: 8000,
          maxUsersPerWorkspace: 20,
          requestsPerMinute: 30,
          requestsPerHour: 500,
          allowedModels: [
            'gpt-3.5-turbo',
            'gpt-4',
            'claude-3-haiku',
            'claude-3-sonnet',
          ],
          allowedProviders: ['openai', 'anthropic'],
          features: {
            advancedAnalytics: true,
            prioritySupport: true,
            customCredentials: false,
          },
        },
      });
      console.log('✅ Limites do plano pro configurados');
    }

    // Plano Enterprise (exemplo)
    const enterpriseProduct = await prisma.product.findFirst({
      where: { slug: 'enterprise-plan' }
    });

    if (enterpriseProduct) {
      await prisma.planLimits.upsert({
        where: { productId: enterpriseProduct.id },
        update: {
          monthlyTokenLimit: 1000000,    // 1M tokens por mês
          dailyTokenLimit: 50000,        // 50k tokens por dia
          maxTokensPerRequest: 16000,    // Máximo 16k tokens por requisição
          maxUsersPerWorkspace: 100,     // Máximo 100 usuários
          requestsPerMinute: 100,        // 100 requisições por minuto
          requestsPerHour: 2000,         // 2000 requisições por hora
          allowedModels: [
            'gpt-3.5-turbo',
            'gpt-4',
            'gpt-4-turbo',
            'claude-3-haiku',
            'claude-3-sonnet',
            'claude-3-opus',
          ],
          allowedProviders: ['openai', 'anthropic'],
          features: {
            advancedAnalytics: true,
            prioritySupport: true,
            customCredentials: true,
            dedicatedSupport: true,
            customLimits: true,
          },
        },
        create: {
          productId: enterpriseProduct.id,
          monthlyTokenLimit: 1000000,
          dailyTokenLimit: 50000,
          maxTokensPerRequest: 16000,
          maxUsersPerWorkspace: 100,
          requestsPerMinute: 100,
          requestsPerHour: 2000,
          allowedModels: [
            'gpt-3.5-turbo',
            'gpt-4',
            'gpt-4-turbo',
            'claude-3-haiku',
            'claude-3-sonnet',
            'claude-3-opus',
          ],
          allowedProviders: ['openai', 'anthropic'],
          features: {
            advancedAnalytics: true,
            prioritySupport: true,
            customCredentials: true,
            dedicatedSupport: true,
            customLimits: true,
          },
        },
      });
      console.log('✅ Limites do plano enterprise configurados');
    }

    console.log('🎉 Configuração de limites concluída com sucesso!');
  } catch (error) {
    console.error('❌ Erro ao configurar limites:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  setupPlanLimits();
}

export default setupPlanLimits;
