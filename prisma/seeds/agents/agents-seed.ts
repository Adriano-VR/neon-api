import { PrismaClient, MarketplaceStatus, PricingType } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

// Função para gerar slug a partir do nome
function makeSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

// Função para ler arquivo markdown e extrair informações
function parseAgentMarkdown(filePath: string): { name: string; description: string; instructions: string } | null {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    
    // Extrair nome do arquivo (removendo extensão e prefixo)
    const fileName = path.basename(filePath, '.md');
    const name = fileName.replace('agente_', '').replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    
    // Extrair descrição (primeira linha após # ou ##)
    const descriptionMatch = content.match(/^#+\s*(.+)$/m);
    const description = descriptionMatch ? descriptionMatch[1] : `Agente especializado em ${name.toLowerCase()}`;
    
    // Extrair instruções (conteúdo principal)
    const instructions = content
      .replace(/^#+\s*.+$/gm, '') // Remove headers
      .replace(/^---$/gm, '') // Remove separadores
      .trim()
      .substring(0, 2000); // Limita a 2000 caracteres
    
    return { name, description, instructions };
  } catch (error) {
    console.error(`❌ Erro ao ler arquivo ${filePath}:`, error);
    return null;
  }
}

export async function seedAgents(prisma: PrismaClient, workspaceId?: string, profileId?: string) {
  console.log('🤖 [Agents Seed] Iniciando seed de agents...\n');

  // Buscar o modelo padrão (glm-4.5-flash)
  const defaultModel = await prisma.model.findUnique({
    where: { slug: 'glm-4.5-flash' },
  });

  if (!defaultModel) {
    console.error('❌ Modelo padrão glm-4.5-flash não encontrado');
    console.log('🔍 Tentando buscar modelo alternativo...');
    
    // Tentar buscar qualquer modelo disponível
    const anyModel = await prisma.model.findFirst();
    if (!anyModel) {
      console.error('❌ Nenhum modelo encontrado no banco de dados');
      return;
    }
    console.log(`📋 Usando modelo alternativo: ${anyModel.name} (${anyModel.slug})`);
  }

  const modelToUse = defaultModel || await prisma.model.findFirst();
  console.log(`📋 Usando modelo: ${modelToUse?.name} (${modelToUse?.slug})`);

  // Processar todos os agentes da pasta atual (onde estão os arquivos .md)
  const agentsDir = __dirname;
  
  console.log('📁 Processando agentes da pasta:', agentsDir);
  
  const agentFiles = fs.readdirSync(agentsDir)
    .filter(file => file.endsWith('.md'))
    .filter(file => file.startsWith('agente_'));

  console.log(`📁 Encontrados ${agentFiles.length} arquivos de agentes`);

  let createdCount = 0;
  let errorCount = 0;
  let updatedCount = 0;

  for (const file of agentFiles) {
    try {
      const filePath = path.join(agentsDir, file);
      const agentData = parseAgentMarkdown(filePath);
      
      if (!agentData) {
        console.error(`❌ Não foi possível processar ${file}`);
        errorCount++;
        continue;
      }

      console.log(`🔄 Processando: ${agentData.name}`);

      // Criar agent como template (sem workspace)
      const agentSlug = makeSlug(agentData.name);
      
      // Determinar categoria baseada no nome do arquivo
      const category = determineCategory(file);
      
      const agent = await prisma.agent.upsert({
        where: { slug: agentSlug },
        update: {
          // Atualizar instruções e descrição se já existir
          instructions: agentData.instructions,
          description: agentData.description,
          category: category,
          currentModelId: modelToUse?.id,
        },
        create: {
          name: agentData.name,
          slug: agentSlug,
          instructions: agentData.instructions,
          description: agentData.description,
          currentModelId: modelToUse?.id,
          is_template: true, // Marcar como template
          status: 'completed', // Status completo para templates
          workspaceId: null, // Sem workspace (template global)
          
          // Marketplace fields
          is_published: true, // Publicado no marketplace
          marketplaceStatus: MarketplaceStatus.PUBLISHED,
          featured: false,
          rating: 0,
          total_ratings: 0,
          downloads: 0,
          views: 0,
          category: category,
          thumbnail: null,
          demo_url: null,
          documentation: null,
          createdById: null, // Criado pelo sistema
        },
      });

      // Criar pricing padrão (gratuito) se não existir
      await prisma.agentPricing.upsert({
        where: { agentId: agent.id },
        update: {},
        create: {
          agentId: agent.id,
          pricingType: PricingType.FREE,
          price: 0,
          currency: 'USD',
          interval: null,
          trialDays: 0,
          usageLimit: null,
          overagePrice: null,
          features: ['basic_usage', 'template_clone'],
        },
      });

      if (agent.createdAt.getTime() === agent.updatedAt.getTime()) {
        console.log(`✅ Agente criado: ${agent.name}`);
        createdCount++;
      } else {
        console.log(`🔄 Agente atualizado: ${agent.name}`);
        updatedCount++;
      }

    } catch (error) {
      console.error(`❌ Erro ao processar ${file}:`, error);
      errorCount++;
    }
  }

  console.log(`\n📊 Resumo do seed:`);
  console.log(`✅ Agentes criados: ${createdCount}`);
  console.log(`🔄 Agentes atualizados: ${updatedCount}`);
  console.log(`❌ Erros: ${errorCount}`);
  console.log(`📁 Total processado: ${agentFiles.length} arquivos`);

  // Se workspaceId e profileId foram fornecidos, criar alguns agentes para o workspace
  if (workspaceId && profileId) {
    console.log('\n🏢 Criando agents para o workspace...');
    
    const workspaceAgents = [
      {
        name: 'Assistente de Marketing',
        slug: 'assistente-marketing-workspace',
        description: 'Agente focado em estratégias de marketing digital',
        instructions: 'Você é um assistente especializado em marketing digital. Ajude com estratégias, campanhas e análise de dados de marketing.',
        category: 'marketing',
      },
      {
        name: 'Assistente de Vendas',
        slug: 'assistente-vendas-workspace',
        description: 'Agente para otimizar processos de vendas',
        instructions: 'Você é um assistente especializado em vendas. Ajude com prospecção, qualificação de leads e fechamento de vendas.',
        category: 'sales',
      },
    ];

    for (const agentData of workspaceAgents) {
      try {
        const agent = await prisma.agent.upsert({
          where: { slug: agentData.slug },
          update: {},
          create: {
            name: agentData.name,
            slug: agentData.slug,
            description: agentData.description,
            instructions: agentData.instructions,
            category: agentData.category,
            currentModelId: modelToUse?.id,
            status: 'completed',
            is_template: false,
            is_published: false,
            workspaceId: workspaceId,
            createdById: profileId,
          },
        });

        console.log(`✅ Agent do workspace criado: ${agent.name}`);
      } catch (error) {
        console.error(`❌ Erro ao criar agent ${agentData.name}:`, error);
      }
    }
  }
}

// Função para determinar categoria baseada no nome do arquivo
function determineCategory(fileName: string): string {
  const name = fileName.toLowerCase();
  
  if (name.includes('agricultura') || name.includes('pecuaria') || name.includes('viticultura') || 
      name.includes('apicultura') || name.includes('aquicultura') || name.includes('avicultura') ||
      name.includes('ovinocultura') || name.includes('suinocultura') || name.includes('equinocultura') ||
      name.includes('cafeicultura') || name.includes('horticultura') || name.includes('flores') ||
      name.includes('organicos') || name.includes('biotecnologia') || name.includes('certificacao') ||
      name.includes('cooperativas') || name.includes('credito_rural') || name.includes('seguradoras')) {
    return 'agriculture';
  }
  
  if (name.includes('marketing') || name.includes('vendas') || name.includes('vendedor') || 
      name.includes('estrategista') || name.includes('gestor_trafego') || name.includes('social_media')) {
    return 'marketing';
  }
  
  if (name.includes('financeiro') || name.includes('contabilidade') || name.includes('billing')) {
    return 'finance';
  }
  
  if (name.includes('juridico') || name.includes('legal')) {
    return 'legal';
  }
  
  if (name.includes('saude') || name.includes('medicina') || name.includes('terapeuta') || 
      name.includes('odontologico') || name.includes('veterinario') || name.includes('clinica')) {
    return 'health';
  }
  
  if (name.includes('suporte') || name.includes('cs') || name.includes('atendimento')) {
    return 'support';
  }
  
  if (name.includes('projetos') || name.includes('produtividade') || name.includes('habitos')) {
    return 'productivity';
  }
  
  if (name.includes('transporte') || name.includes('logistica')) {
    return 'logistics';
  }
  
  if (name.includes('hotel') || name.includes('turismo') || name.includes('hospedagem')) {
    return 'hospitality';
  }
  
  if (name.includes('seguranca') || name.includes('security')) {
    return 'security';
  }
  
  if (name.includes('educacao') || name.includes('treinamento') || name.includes('curso')) {
    return 'education';
  }
  
  return 'business'; // Categoria padrão
}