import { McpServerStatus, PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

export async function seedMarketplaceMcpServers(prisma: PrismaClient) {
  console.log(
    '🛒 [Marketplace MCP Servers Seed] Iniciando seed de MCP Servers no marketplace...\n',
  );

  // Buscar workspaces existentes
  const workspaces = await prisma.workspace.findMany({
    take: 3,
  });

  if (workspaces.length === 0) {
    console.log(
      '⚠️ [Marketplace MCP Servers Seed] Nenhum workspace encontrado. Pulando seed de MCP Servers.',
    );
    return;
  }

  // Buscar profiles existentes
  const profiles = await prisma.profile.findMany({
    take: 3,
  });

  if (profiles.length === 0) {
    console.log(
      '⚠️ [Marketplace MCP Servers Seed] Nenhum profile encontrado. Pulando seed de MCP Servers.',
    );
    return;
  }

  // Criar MCP Servers com diferentes funcionalidades
  const marketplaceMcpServers = [
    {
      name: 'MCP Server de Análise de Dados',
      description:
        'Servidor MCP especializado em análise de dados, visualização e business intelligence',
      url: 'https://mcp-analytics.example.com',
      port: 8080,
      protocol: 'https',
      version: '1.2.0',
      status: McpServerStatus.ACTIVE,
      isActive: true,
      settings: {
        timeout: 30000,
        retries: 3,
        maxConnections: 100,
        rateLimit: 1000,
      },
      metadata: {
        category: 'analytics',
        tags: ['analytics', 'data', 'visualization', 'bi'],
        features: ['data_processing', 'chart_generation', 'report_export'],
        documentation: 'https://docs.example.com/mcp-analytics',
        author: 'DataCorp',
        license: 'MIT',
      },
      workspaceId: workspaces[0]?.id,
      createdById: profiles[0]?.id,
    },
    {
      name: 'MCP Server de Integração CRM',
      description:
        'Servidor MCP para integração com sistemas CRM populares como Salesforce, HubSpot e Pipedrive',
      url: 'https://mcp-crm.example.com',
      port: 8081,
      protocol: 'https',
      version: '1.1.5',
      status: McpServerStatus.ACTIVE,
      isActive: true,
      settings: {
        timeout: 45000,
        retries: 5,
        maxConnections: 50,
        rateLimit: 500,
      },
      metadata: {
        category: 'crm',
        tags: ['crm', 'salesforce', 'hubspot', 'pipedrive', 'credential'],
        features: ['contact_management', 'lead_tracking', 'deal_project'],
        documentation: 'https://docs.example.com/mcp-crm',
        author: 'IntegratePro',
        license: 'Apache 2.0',
      },
      workspaceId: workspaces[1]?.id,
      createdById: profiles[1]?.id,
    },
    {
      name: 'MCP Server de Automação de Marketing',
      description:
        'Servidor MCP para automação de campanhas de marketing, email marketing e redes sociais',
      url: 'https://mcp-marketing.example.com',
      port: 8082,
      protocol: 'https',
      version: '1.3.0',
      status: McpServerStatus.ACTIVE,
      isActive: true,
      settings: {
        timeout: 60000,
        retries: 3,
        maxConnections: 200,
        rateLimit: 2000,
      },
      metadata: {
        category: 'marketing',
        tags: ['marketing', 'automation', 'email', 'social_media', 'campaigns'],
        features: [
          'email_campaigns',
          'social_scheduling',
          'analytics',
          'a_b_testing',
        ],
        documentation: 'https://docs.example.com/mcp-marketing',
        author: 'MarketingTech',
        license: 'GPL v3',
      },
      workspaceId: workspaces[2]?.id,
      createdById: profiles[2]?.id,
    },
    {
      name: 'MCP Server de Processamento de Documentos',
      description:
        'Servidor MCP para processamento, análise e extração de dados de documentos PDF, Word e Excel',
      url: 'https://mcp-documents.example.com',
      port: 8083,
      protocol: 'https',
      version: '1.0.8',
      status: McpServerStatus.ACTIVE,
      isActive: true,
      settings: {
        timeout: 90000,
        retries: 2,
        maxConnections: 75,
        rateLimit: 300,
      },
      metadata: {
        category: 'documents',
        tags: ['documents', 'pdf', 'word', 'excel', 'ocr', 'extraction'],
        features: [
          'pdf_processing',
          'ocr_extraction',
          'table_parsing',
          'form_filling',
        ],
        documentation: 'https://docs.example.com/mcp-documents',
        author: 'DocProcess',
        license: 'MIT',
      },
      workspaceId: workspaces[0]?.id,
      createdById: profiles[0]?.id,
    },
    {
      name: 'MCP Server de APIs Externas',
      description:
        'Servidor MCP que agrega múltiplas APIs externas como Google, OpenAI, Stripe e outras',
      url: 'https://mcp-apis.example.com',
      port: 8084,
      protocol: 'https',
      version: '1.4.2',
      status: McpServerStatus.ACTIVE,
      isActive: true,
      settings: {
        timeout: 30000,
        retries: 4,
        maxConnections: 150,
        rateLimit: 1500,
      },
      metadata: {
        category: 'apis',
        tags: ['apis', 'google', 'openai', 'stripe', 'webhooks', 'credential'],
        features: [
          'api_aggregation',
          'rate_limiting',
          'caching',
          'webhook_handling',
        ],
        documentation: 'https://docs.example.com/mcp-apis',
        author: 'APIGateway',
        license: 'BSD 3-Clause',
      },
      workspaceId: workspaces[1]?.id,
      createdById: profiles[1]?.id,
    },
  ];

  let createdCount = 0;
  let errorCount = 0;

  for (const serverData of marketplaceMcpServers) {
    try {
      // Criar o MCP Server
      const mcpServer = await prisma.mcpServer.create({
        data: {
          id: uuidv4(),
          name: serverData.name,
          description: serverData.description,
          url: serverData.url,
          port: serverData.port,
          protocol: serverData.protocol,
          version: serverData.version,
          status: serverData.status,
          isActive: serverData.isActive,
          settings: serverData.settings,
          metadata: serverData.metadata,
          workspaceId: serverData.workspaceId,
          createdById: serverData.createdById,
        },
      });

      // Criar ferramentas para o servidor
      const tools = generateToolsForServer(
        serverData.name,
        serverData.metadata.category,
      );
      for (const toolData of tools) {
        await prisma.mcpTool.create({
          data: {
            id: uuidv4(),
            name: toolData.name,
            description: toolData.description,
            inputSchema: toolData.inputSchema,
            outputSchema: toolData.outputSchema,
            parameters: toolData.parameters,
            isActive: true,
            serverId: mcpServer.id,
          },
        });
      }

      // Criar recursos para o servidor
      const resources = generateResourcesForServer(
        serverData.name,
        serverData.metadata.category,
      );
      for (const resourceData of resources) {
        await prisma.mcpResource.create({
          data: {
            id: uuidv4(),
            name: resourceData.name,
            description: resourceData.description,
            type: resourceData.type,
            uri: resourceData.uri,
            mimeType: resourceData.mimeType,
            size: resourceData.size,
            metadata: resourceData.metadata,
            isActive: true,
            serverId: mcpServer.id,
          },
        });
      }

      console.log(
        `✅ [Marketplace MCP Servers Seed] MCP Server "${serverData.name}" criado com sucesso`,
      );
      createdCount++;
    } catch (error) {
      console.error(
        `❌ [Marketplace MCP Servers Seed] Erro ao criar MCP Server "${serverData.name}":`,
        error,
      );
      errorCount++;
    }
  }

  console.log(`\n📊 [Marketplace MCP Servers Seed] Resumo:`);
  console.log(`   ✅ MCP Servers criados: ${createdCount}`);
  console.log(`   ❌ Erros: ${errorCount}`);
  console.log(`   📁 Total processado: ${marketplaceMcpServers.length}\n`);
}

function generateToolsForServer(serverName: string, category: string) {
  const toolsByCategory = {
    analytics: [
      {
        name: 'analyzeData',
        description: 'Analisa dados e gera insights',
        inputSchema: {
          type: 'object',
          properties: {
            data: { type: 'array', description: 'Dados para análise' },
            metrics: { type: 'array', description: 'Métricas a calcular' },
          },
        },
        outputSchema: {
          type: 'object',
          properties: {
            insights: { type: 'array', description: 'Insights gerados' },
            charts: { type: 'array', description: 'Gráficos gerados' },
          },
        },
        parameters: { required: ['data'] },
      },
      {
        name: 'generateReport',
        description: 'Gera relatórios de análise',
        inputSchema: {
          type: 'object',
          properties: {
            data: { type: 'object', description: 'Dados para o relatório' },
            format: { type: 'string', description: 'Formato do relatório' },
          },
        },
        outputSchema: {
          type: 'object',
          properties: {
            report: { type: 'string', description: 'Relatório gerado' },
            url: { type: 'string', description: 'URL do relatório' },
          },
        },
        parameters: { required: ['data'] },
      },
    ],
    crm: [
      {
        name: 'createContact',
        description: 'Cria um novo contato no CRM',
        inputSchema: {
          type: 'object',
          properties: {
            name: { type: 'string', description: 'Nome do contato' },
            email: { type: 'string', description: 'Email do contato' },
            phone: { type: 'string', description: 'Telefone do contato' },
          },
        },
        outputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'ID do contato criado' },
            status: { type: 'string', description: 'Status da operação' },
          },
        },
        parameters: { required: ['name', 'email'] },
      },
      {
        name: 'updateLead',
        description: 'Atualiza informações de um lead',
        inputSchema: {
          type: 'object',
          properties: {
            leadId: { type: 'string', description: 'ID do lead' },
            data: { type: 'object', description: 'Dados para atualizar' },
          },
        },
        outputSchema: {
          type: 'object',
          properties: {
            success: { type: 'boolean', description: 'Sucesso da operação' },
            updatedAt: { type: 'string', description: 'Data da atualização' },
          },
        },
        parameters: { required: ['leadId', 'data'] },
      },
    ],
    marketing: [
      {
        name: 'sendEmailCampaign',
        description: 'Envia campanha de email',
        inputSchema: {
          type: 'object',
          properties: {
            subject: { type: 'string', description: 'Assunto do email' },
            content: { type: 'string', description: 'Conteúdo do email' },
            recipients: {
              type: 'array',
              description: 'Lista de destinatários',
            },
          },
        },
        outputSchema: {
          type: 'object',
          properties: {
            campaignId: { type: 'string', description: 'ID da campanha' },
            sentCount: {
              type: 'number',
              description: 'Número de emails enviados',
            },
          },
        },
        parameters: { required: ['subject', 'content', 'recipients'] },
      },
      {
        name: 'scheduleSocialPost',
        description: 'Agenda post nas redes sociais',
        inputSchema: {
          type: 'object',
          properties: {
            platform: { type: 'string', description: 'Plataforma social' },
            content: { type: 'string', description: 'Conteúdo do post' },
            scheduledAt: { type: 'string', description: 'Data/hora agendada' },
          },
        },
        outputSchema: {
          type: 'object',
          properties: {
            postId: { type: 'string', description: 'ID do post' },
            status: { type: 'string', description: 'Status do agendamento' },
          },
        },
        parameters: { required: ['platform', 'content', 'scheduledAt'] },
      },
    ],
    documents: [
      {
        name: 'extractText',
        description: 'Extrai texto de documentos',
        inputSchema: {
          type: 'object',
          properties: {
            fileUrl: { type: 'string', description: 'URL do arquivo' },
            fileType: { type: 'string', description: 'Tipo do arquivo' },
          },
        },
        outputSchema: {
          type: 'object',
          properties: {
            text: { type: 'string', description: 'Texto extraído' },
            confidence: {
              type: 'number',
              description: 'Confiança da extração',
            },
          },
        },
        parameters: { required: ['fileUrl', 'fileType'] },
      },
      {
        name: 'parseTable',
        description: 'Extrai tabelas de documentos',
        inputSchema: {
          type: 'object',
          properties: {
            fileUrl: { type: 'string', description: 'URL do arquivo' },
            pageNumber: { type: 'number', description: 'Número da página' },
          },
        },
        outputSchema: {
          type: 'object',
          properties: {
            tables: { type: 'array', description: 'Tabelas encontradas' },
            count: { type: 'number', description: 'Número de tabelas' },
          },
        },
        parameters: { required: ['fileUrl'] },
      },
    ],
    apis: [
      {
        name: 'callExternalAPI',
        description: 'Chama API externa',
        inputSchema: {
          type: 'object',
          properties: {
            endpoint: { type: 'string', description: 'Endpoint da API' },
            method: { type: 'string', description: 'Método HTTP' },
            data: { type: 'object', description: 'Dados da requisição' },
          },
        },
        outputSchema: {
          type: 'object',
          properties: {
            response: { type: 'object', description: 'Resposta da API' },
            status: { type: 'number', description: 'Status HTTP' },
          },
        },
        parameters: { required: ['endpoint', 'method'] },
      },
      {
        name: 'handleWebhook',
        description: 'Processa webhook recebido',
        inputSchema: {
          type: 'object',
          properties: {
            event: { type: 'string', description: 'Tipo do evento' },
            payload: { type: 'object', description: 'Dados do webhook' },
          },
        },
        outputSchema: {
          type: 'object',
          properties: {
            processed: { type: 'boolean', description: 'Se foi processado' },
            result: {
              type: 'object',
              description: 'Resultado do processamento',
            },
          },
        },
        parameters: { required: ['event', 'payload'] },
      },
    ],
  };

  return (
    toolsByCategory[category as keyof typeof toolsByCategory] || [
      {
        name: 'defaultTool',
        description: 'Ferramenta padrão do servidor',
        inputSchema: { type: 'object', properties: {} },
        outputSchema: { type: 'object', properties: {} },
        parameters: {},
      },
    ]
  );
}

function generateResourcesForServer(serverName: string, category: string) {
  const resourcesByCategory = {
    analytics: [
      {
        name: 'Analytics Dashboard',
        description: 'Dashboard de análises e métricas',
        type: 'dashboard',
        uri: 'https://analytics.example.com/dashboard',
        mimeType: 'application/json',
        size: 1024,
        metadata: { category: 'analytics', type: 'dashboard' },
      },
      {
        name: 'Data Templates',
        description: 'Templates para análise de dados',
        type: 'template',
        uri: 'https://analytics.example.com/templates',
        mimeType: 'application/json',
        size: 2048,
        metadata: { category: 'analytics', type: 'template' },
      },
    ],
    crm: [
      {
        name: 'CRM Schema',
        description: 'Schema do banco de dados CRM',
        type: 'schema',
        uri: 'https://crm.example.com/schema',
        mimeType: 'application/json',
        size: 512,
        metadata: { category: 'crm', type: 'schema' },
      },
      {
        name: 'Contact Templates',
        description: 'Templates de contatos',
        type: 'template',
        uri: 'https://crm.example.com/contact-templates',
        mimeType: 'application/json',
        size: 1024,
        metadata: { category: 'crm', type: 'template' },
      },
    ],
    marketing: [
      {
        name: 'Email Templates',
        description: 'Templates de email marketing',
        type: 'template',
        uri: 'https://marketing.example.com/email-templates',
        mimeType: 'application/json',
        size: 1536,
        metadata: { category: 'marketing', type: 'template' },
      },
      {
        name: 'Campaign Assets',
        description: 'Assets para campanhas',
        type: 'asset',
        uri: 'https://marketing.example.com/assets',
        mimeType: 'application/json',
        size: 3072,
        metadata: { category: 'marketing', type: 'asset' },
      },
    ],
    documents: [
      {
        name: 'Document Templates',
        description: 'Templates de documentos',
        type: 'template',
        uri: 'https://documents.example.com/templates',
        mimeType: 'application/json',
        size: 1024,
        metadata: { category: 'documents', type: 'template' },
      },
      {
        name: 'OCR Models',
        description: 'Modelos de OCR',
        type: 'model',
        uri: 'https://documents.example.com/ocr-models',
        mimeType: 'application/octet-stream',
        size: 5120,
        metadata: { category: 'documents', type: 'model' },
      },
    ],
    apis: [
      {
        name: 'API Documentation',
        description: 'Documentação das APIs',
        type: 'documentation',
        uri: 'https://apis.example.com/docs',
        mimeType: 'text/html',
        size: 2048,
        metadata: { category: 'apis', type: 'documentation' },
      },
      {
        name: 'API Keys',
        description: 'Chaves de API configuradas',
        type: 'config',
        uri: 'https://apis.example.com/keys',
        mimeType: 'application/json',
        size: 512,
        metadata: { category: 'apis', type: 'config' },
      },
    ],
  };

  return (
    resourcesByCategory[category as keyof typeof resourcesByCategory] || [
      {
        name: 'Default Resource',
        description: 'Recurso padrão do servidor',
        type: 'default',
        uri: 'https://example.com/default',
        mimeType: 'application/json',
        size: 1024,
        metadata: { category: 'default', type: 'default' },
      },
    ]
  );
}
