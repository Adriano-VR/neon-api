import { Prisma, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const defaultPropsModels = {
  status: 'published',
  internal: true,
  isActive: true,
};

// Para o seed, vamos usar uma chave simples ou deixar vazia
// A criptografia será aplicada posteriormente quando necessário
const zAIKey = process.env.ZAI_API_KEY || '';

export const PROVIDERS_CONSTANTS_SEED: Prisma.ProviderCreateInput[] = [

  {
    slug: 'openai',
    name: 'OpenAI',
    color: '#000000',
    models: {
      create: [
        {
          slug: 'gpt-3-5-turbo',
          name: 'GPT-3.5 Turbo',
          description: 'Modelo rápido e eficiente para conversas',
          ...defaultPropsModels,
        },
        {
          slug: 'gpt-4o',
          name: 'GPT-4o',
          description: 'Modelo mais avançado com multimodalidade',
          ...defaultPropsModels,
        },
        {
          slug: 'gpt-4-1',
          name: 'GPT-4.1',
          description: 'Versão mais recente do GPT-4',
          ...defaultPropsModels,
        },
      ],
    },
  },
  {
    slug: 'anthropic',
    name: 'Anthropic',
    color: '#000000',
    models: {
      create: [
        {
          slug: 'claude-3-opus',
          name: 'Claude 3 Opus',
          description: 'Modelo mais capaz da Anthropic',
          ...defaultPropsModels,
        },
        {
          slug: 'claude-3-sonnet',
          name: 'Claude 3 Sonnet',
          description: 'Modelo equilibrado entre velocidade e capacidade',
          ...defaultPropsModels,
        },
      ],
    },
  },
  {
    slug: 'google',
    name: 'Google',
    color: '#000000',
    models: {
      create: [
        {
          slug: 'gemini-pro',
          name: 'Gemini Pro',
          description: 'Modelo avançado do Google para conversas',
          ...defaultPropsModels,
        },
        {
          slug: 'gemini-flash',
          name: 'Gemini Flash',
          description: 'Modelo rápido e eficiente do Google',
          ...defaultPropsModels,
        },
      ],
    },
  },
  {
    slug: 'zai',
    name: 'Z Ai',
    color: '#000000',
    settings: {
      apiKey: zAIKey, // Usar a chave diretamente para o seed
      base_url: 'https://api.z.ai/api/paas/v4/',
    },
    models: {
      create: [
        {
          slug: 'glm-4.5-flash',
          name: 'GLM-4.5 Flash',
          description: 'Modelo gratuito da Z.ai',
          ...defaultPropsModels,
        },
        {
          slug: 'glm-4.5',
          name: 'GLM-4.5',
          description: 'Modelo principal da Z.ai',
          ...defaultPropsModels,
        },
        {
          slug: 'glm-4.5-air',
          name: 'GLM-4.5 Air',
          description: 'Modelo leve da Z.ai',
          ...defaultPropsModels,
        },
      ],
    },
  },
  {
    slug: 'deepseek',
    name: 'DeepSeek',
    color: '#000000',
    models: {
      create: [
        {
          slug: 'deepseek-coder',
          name: 'DeepSeek Coder',
          description: 'Modelo especializado em código',
          ...defaultPropsModels,
        },
        {
          slug: 'deepseek-chat',
          name: 'DeepSeek Chat',
          description: 'Modelo conversacional da DeepSeek',
          ...defaultPropsModels,
        },
      ],
    },
  },
];

// Função para criar providers
export const seedProviders = async () => {
  try {
    for (const provider of PROVIDERS_CONSTANTS_SEED) {
      const appCreated = await prisma.provider.upsert({
        where: { slug: provider.slug },
        update: {},
        create: provider,
      });
      console.log(`✅ App criado/atualizado: ${appCreated.name}`);
    }
  } catch (error) {
    console.error('💥 [Basic Seed] Erro ao criar providers:', error);
  }
};

// Executar se chamado diretamente
if (require.main === module) {
  seedProviders()
    .then(() => {
      console.log('✅ Seed de providers concluído!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Erro no seed:', error);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}