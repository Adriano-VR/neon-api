#!/usr/bin/env ts-node

import {
  McpServerStatus,
  Prisma,
  PrismaClient,
  Visibility,
} from '@prisma/client';

const prisma = new PrismaClient();

export const seedMcpServers = async (workspaces: any[]) => {
  // Encontrar o primeiro workspace disponível
  const targetWorkspace = workspaces.find((w) => w.slug);
  
  if (!targetWorkspace) {
    throw new Error('Nenhum workspace encontrado');
  }

  console.log(`🚀 Criando MCP Servers para o workspace ${targetWorkspace.name}...`);

  // 1. Buscar o primeiro perfil para usar como criador
  const firstProfile = await prisma.profile.findFirst();

  if (!firstProfile) {
    throw new Error('Nenhum perfil encontrado no sistema');
  }

  // 2. Criar MCP Servers
  const mcpServers: Prisma.McpServerCreateInput[] = [
    {
      id: 'mcp-google-calendar-001',
      name: 'Google Calendar MCP Server',
      logoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg',
      description: 'Servidor MCP para integração com Google Calendar',
      url: 'https://google-calendar-mcp.supersquad.com',
      port: 8081,
      protocol: 'https',
      version: '1.0.0',
      status: McpServerStatus.ACTIVE,
      visibility: Visibility.PUBLIC,
      inMarketplace: true,
      settings: {
        timeout: 25000,
        retries: 3,
        maxConnections: 50,
        rateLimit: 100,
        googleConfig: {
          apiKey: process.env.GOOGLE_API_KEY || 'demo_key',
          calendarId: process.env.GOOGLE_CALENDAR_ID || 'primary',
          timezone: 'America/Sao_Paulo',
        },
      },
      metadata: {
        category: 'productivity',
        tags: ['google', 'calendar', 'scheduling', 'events'],
        features: [
          'event_creation',
          'calendar_management',
          'scheduling',
          'reminders',
        ],
        documentation: 'https://docs.supersquad.com/google-calendar-mcp',
        author: 'Supersquad Team',
        license: 'MIT',
      },
      createdBy: {
        connect: {
          id: firstProfile.id,
        },
      },
      workspace: {
        connect: {
          id: targetWorkspace.id,
        },
      },
    },
    {
      id: 'mcp-gmail-001',
      name: 'Gmail MCP Server',
      logoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg',
      description: 'Servidor MCP para integração com Gmail',
      url: 'https://gmail-mcp.supersquad.com',
      port: 8082,
      protocol: 'https',
      version: '1.0.0',
      status: McpServerStatus.ACTIVE,
      visibility: Visibility.PUBLIC,
      inMarketplace: true,
      settings: {
        timeout: 30000,
        retries: 3,
        maxConnections: 40,
        rateLimit: 150,
        gmailConfig: {
          apiKey: process.env.GMAIL_API_KEY || 'demo_key',
          userId: process.env.GMAIL_USER_ID || 'me',
          maxResults: 100,
        },
      },
      metadata: {
        category: 'communication',
        tags: ['gmail', 'email', 'communication', 'google'],
        features: [
          'email_sending',
          'email_reading',
          'label_management',
          'search',
        ],
        documentation: 'https://docs.supersquad.com/gmail-mcp',
        author: 'Supersquad Team',
        license: 'MIT',
      },
      createdBy: {
        connect: {
          id: firstProfile.id,
        },
      },
      workspace: {
        connect: {
          id: targetWorkspace.id,
        },
      },
    },
    {
      id: 'mcp-brave-email-001',
      name: 'Brave Email MCP Server',
      logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/9/9e/Brave_Software_logo_%282020%29.svg',
      description: 'Servidor MCP para integração com serviço de email do Brave',
      url: 'https://brave-email-mcp.supersquad.com',
      port: 8083,
      protocol: 'https',
      version: '1.0.0',
      status: McpServerStatus.ACTIVE,
      visibility: Visibility.PUBLIC,
      inMarketplace: true,
      settings: {
        timeout: 25000,
        retries: 3,
        maxConnections: 35,
        rateLimit: 120,
        braveConfig: {
          apiKey: process.env.BRAVE_API_KEY || 'demo_key',
          endpoint: 'https://api.brave.com/email',
          privacy: true,
        },
      },
      metadata: {
        category: 'communication',
        tags: ['brave', 'email', 'privacy', 'communication'],
        features: [
          'email_sending',
          'email_reading',
          'privacy_protection',
          'security',
        ],
        documentation: 'https://docs.supersquad.com/brave-email-mcp',
        author: 'Supersquad Team',
        license: 'MIT',
      },
      createdBy: {
        connect: {
          id: firstProfile.id,
        },
      },
      workspace: {
        connect: {
          id: targetWorkspace.id,
        },
      },
    },
    {
      id: 'mcp-whatsapp-api-001',
      name: 'WhatsApp API MCP Server',
      logoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg',
      description: 'Servidor MCP para integração com WhatsApp Business API',
      url: 'https://whatsapp-api-mcp.supersquad.com',
      port: 8084,
      protocol: 'https',
      version: '1.0.0',
      status: McpServerStatus.ACTIVE,
      visibility: Visibility.PUBLIC,
      inMarketplace: true,
      settings: {
        timeout: 20000,
        retries: 3,
        maxConnections: 60,
        rateLimit: 200,
        whatsappConfig: {
          apiKey: process.env.WHATSAPP_API_KEY || 'demo_key',
          phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || 'demo_id',
          businessAccountId:
            process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || 'demo_account',
        },
      },
      metadata: {
        category: 'communication',
        tags: ['whatsapp', 'messaging', 'business', 'api'],
        features: [
          'message_sending',
          'message_receiving',
          'media_sharing',
          'contact_management',
          'webhook_handling',
        ],
        documentation: 'https://docs.supersquad.com/whatsapp-api-mcp',
        author: 'Supersquad Team',
        license: 'MIT',
      },
      createdBy: {
        connect: {
          id: firstProfile.id,
        },
      },
      workspace: {
        connect: {
          id: targetWorkspace.id,
        },
      },
    },
    {
      id: 'mcp-instagram-001',
      name: 'Instagram MCP Server',
      logoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/e/e7/Instagram_logo_2016.svg',
      description: 'Servidor MCP para integração com Instagram',
      url: 'https://instagram-mcp.supersquad.com',
      port: 8085,
      protocol: 'https',
      version: '1.0.0',
      status: McpServerStatus.ACTIVE,
      visibility: Visibility.PUBLIC,
      inMarketplace: true,
      settings: {
        timeout: 30000,
        retries: 3,
        maxConnections: 45,
        rateLimit: 100,
        instagramConfig: {
          apiKey: process.env.INSTAGRAM_API_KEY || 'demo_key',
          userId: process.env.INSTAGRAM_USER_ID || 'demo_user',
          businessAccount: true,
        },
      },
      metadata: {
        category: 'social_media',
        tags: ['instagram', 'social_media', 'marketing', 'content'],
        features: [
          'post_creation',
          'story_management',
          'analytics',
          'engagement_tracking',
          'content_scheduling',
        ],
        documentation: 'https://docs.supersquad.com/instagram-mcp',
        author: 'Supersquad Team',
        license: 'MIT',
      },
      createdBy: {
        connect: {
          id: firstProfile.id,
        },
      },
      workspace: {
        connect: {
          id: targetWorkspace.id,
        },
      },
    },
    {
      id: 'mcp-anycrawl-001',
      name: 'AnyCrawl MCP Server',
      logoUrl: 'https://cdn-icons-png.flaticon.com/512/1055/1055687.png',
      description:
        'Servidor MCP para web scraping e extração de dados com AnyCrawl',
      url: 'https://anycrawl-mcp.supersquad.com',
      port: 8086,
      protocol: 'https',
      version: '1.0.0',
      status: McpServerStatus.ACTIVE,
      visibility: Visibility.PUBLIC,
      inMarketplace: true,
      settings: {
        timeout: 30000,
        retries: 3,
        maxConnections: 50,
        rateLimit: 100,
        scrapingRules: {
          respectRobotsTxt: true,
          delayBetweenRequests: 1000,
          maxConcurrentRequests: 5,
        },
      },
      metadata: {
        category: 'web_scraping',
        tags: ['scraping', 'data_extraction', 'web_crawling'],
        features: ['url_scraping', 'data_parsing', 'content_extraction'],
        documentation: 'https://docs.supersquad.com/anycrawl-mcp',
        author: 'Supersquad Team',
        license: 'MIT',
      },
      createdBy: {
        connect: {
          id: firstProfile.id,
        },
      },
      workspace: {
        connect: {
          id: targetWorkspace.id,
        },
      },
    },
    {
      id: 'mcp-ups-001',
      name: 'UPS MCP Server',
      logoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/9/9f/UPS_logo_2014.svg',
      description: 'Servidor MCP para integração com serviços de logística UPS',
      url: 'https://ups-mcp.supersquad.com',
      port: 8087,
      protocol: 'https',
      version: '1.0.0',
      status: McpServerStatus.ACTIVE,
      visibility: Visibility.PUBLIC,
      inMarketplace: false,
      settings: {
        timeout: 45000,
        retries: 5,
        maxConnections: 30,
        rateLimit: 200,
        upsConfig: {
          apiKey: process.env.UPS_API_KEY || 'demo_key',
          accountNumber: process.env.UPS_ACCOUNT_NUMBER || 'demo_account',
          testMode: true,
        },
      },
      metadata: {
        category: 'logistics',
        tags: ['shipping', 'logistics', 'ups', 'delivery'],
        features: ['tracking', 'rate_calculation', 'label_generation'],
        documentation: 'https://docs.supersquad.com/ups-mcp',
        author: 'Supersquad Team',
        license: 'MIT',
      },
      createdBy: {
        connect: {
          id: firstProfile.id,
        },
      },
      workspace: {
        connect: {
          id: targetWorkspace.id,
        },
      },
    },
    {
      id: 'whatsapp-mcp-server',
      name: 'Whatsapp MCP Server',
      logoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg',
      description: 'Servidor MCP para integração com Whatsapp',
      url: 'https://wuzapi-mcp-589863214062.us-central1.run.app/mcp',
      port: 8082,
      protocol: 'https',
      version: '1.0.0',
      status: McpServerStatus.ACTIVE,
      visibility: Visibility.PUBLIC,
      inMarketplace: true,
      settings: {
        timeout: 15000,
        retries: 2,
        maxConnections: 20,
        rateLimit: 50,
        testMode: true,
        debugMode: true,
      },
      metadata: {
        category: 'testing',
        tags: ['test', 'development', 'debug'],
        features: ['mock_data', 'test_endpoints', 'debug_logs'],
        documentation: 'https://docs.supersquad.com/teste-mcp',
        author: 'Supersquad Team',
        license: 'MIT',
      },
      createdBy: {
        connect: {
          id: firstProfile.id,
        },
      },
      workspace: {
        connect: {
          id: targetWorkspace.id,
        },
      },
      tools: [
        {
          name: 'list-users',
          description:
            'Lista todos os usuários do WUZAPI com informações de conexão e status',
          slug: 'list-users',
        },
        {
          name: 'create-user',
          description:
            'Cria um novo usuário no WUZAPI com configurações opcionais de proxy e S3\n\n    Args:\n        name: Nome do usuário (obrigatório)\n        token: Token único do usuário (obrigatório)\n        webhook: URL do webhook para receber eventos (opcional)\n        events: Eventos para se inscrever (ex: "All", "Message", "ReadReceipt") (opcional)\n        proxyConfig: Configuração de proxy com enabled e proxyURL (opcional)\n        s3Config: Configuração S3 para armazenamento de arquivos (opcional)',
          slug: 'create-user',
        },
        {
          name: 'delete-user',
          description:
            'Deleta um usuário do banco de dados do WUZAPI\n\n    Args:\n        userId: ID do usuário a ser deletado (obrigatório)',
          slug: 'delete-user',
        },
        {
          name: 'delete-user-full',
          description:
            'Deleta um usuário completamente do WUZAPI, incluindo logout, desconexão, limpeza de memória e remoção de arquivos S3\n\n    Args:\n        userId: ID do usuário a ser deletado completamente (obrigatório)',
          slug: 'delete-user-full',
        },
        {
          name: 'send-text',
          description:
            'Envia uma mensagem de texto para um número de telefone\n\n    Args:\n        phone: Número de telefone do destinatário (obrigatório)\n        body: Conteúdo da mensagem de texto (obrigatório)\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'send-text',
        },
        {
          name: 'send-image',
          description:
            'Envia uma imagem para um número de telefone\n\n    Args:\n        phone: Número de telefone do destinatário (obrigatório)\n        body: Legenda da imagem (opcional)\n        image: URL da imagem ou dados base64 (obrigatório)\n        filename: Nome do arquivo da imagem (opcional)\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'send-image',
        },
        {
          name: 'send-audio',
          description:
            'Envia um arquivo de áudio para um número de telefone\n\n    Args:\n        phone: Número de telefone do destinatário (obrigatório)\n        audio: URL do áudio ou dados base64 (obrigatório)\n        filename: Nome do arquivo de áudio (opcional)\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'send-audio',
        },
        {
          name: 'send-document',
          description:
            'Envia um documento para um número de telefone\n\n    Args:\n        phone: Número de telefone do destinatário (obrigatório)\n        body: Legenda do documento (opcional)\n        document: URL do documento ou dados base64 (obrigatório)\n        filename: Nome do arquivo do documento (obrigatório)\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'send-document',
        },
        {
          name: 'react-message',
          description:
            'Reage a uma mensagem com um emoji\n\n    Args:\n        phone: Número de telefone do destinatário (obrigatório)\n        messageId: ID da mensagem para reagir (obrigatório)\n        emoji: Emoji para a reação (ex: 👍, ❤️, 😂) (obrigatório)\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'react-message',
        },
        {
          name: 'mark-read',
          description:
            'Marca uma mensagem como lida\n\n    Args:\n        phone: Número de telefone do destinatário (obrigatório)\n        messageId: ID da mensagem para marcar como lida (obrigatório)\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'mark-read',
        },
        {
          name: 'delete-message',
          description:
            'Deleta uma mensagem\n\n    Args:\n        phone: Número de telefone do destinatário (obrigatório)\n        messageId: ID da mensagem para deletar (obrigatório)\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'delete-message',
        },
        {
          name: 'connect-session',
          description:
            'Conecta à sessão do WhatsApp. Se não houver sessão anterior, gera QR code. Opcionalmente limita webhooks a tipos específicos de eventos.\n\n    Args:\n        subscribe: Tipos de eventos para se inscrever: Message, ReadReceipt, Presence, HistorySync, ChatPresence. Se não fornecido, inscreve-se em todos os eventos (opcional)\n        immediate: Se false, aguarda 10 segundos para obter status real da conexão. Se true, retorna imediatamente (opcional)\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'connect-session',
        },
        {
          name: 'disconnect-session',
          description:
            'Desconecta da sessão do WhatsApp. A sessão não é terminada, então chamar connect novamente reutilizará a sessão anterior evitando escaneamento de QR code\n\n    Args:\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'disconnect-session',
        },
        {
          name: 'logout-session',
          description:
            'Faz logout do WhatsApp e termina a sessão. Na próxima vez que connect for chamado, será necessário escanear QR code novamente\n\n    Args:\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'logout-session',
        },
        {
          name: 'get-session-status',
          description:
            'Obtém o status da conexão e sessão, incluindo conexão websocket e status de login\n\n    Args:\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'get-session-status',
        },
        {
          name: 'get-session-qr',
          description:
            'Obtém o QR code para escaneamento se o usuário estiver conectado mas não logado. Se já estiver logado, QRCode será vazio\n\n    Args:\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'get-session-qr',
        },
        {
          name: 'pair-phone',
          description:
            'Obtém o código para inserir no cliente WhatsApp quando fizer pairing por número de telefone ao invés de QR code\n\n    Args:\n        phone: Número de telefone para pairing (formato: 5491155553934) (obrigatório)\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'pair-phone',
        },
        {
          name: 'set-proxy',
          description:
            'Configura ou desabilita a configuração de proxy para o usuário\n\n    Args:\n        proxyUrl: URL do proxy (ex: "http://host:port" ou "socks5://user:pass@host:port") (obrigatório)\n        enable: Se deve habilitar ou desabilitar o proxy (obrigatório)\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'set-proxy',
        },
        {
          name: 's3-config',
          description:
            'Configura as configurações de armazenamento S3 para o usuário armazenar arquivos de mídia. Suporta AWS S3, MinIO, Backblaze B2 e outros serviços compatíveis com S3\n\n    Args:\n        enabled: Se o armazenamento S3 está habilitado (obrigatório)\n        endpoint: URL do endpoint S3 (deixe vazio para AWS S3) (opcional)\n        region: Região S3 (opcional)\n        bucket: Nome do bucket S3 (opcional)\n        accessKey: Chave de acesso S3 (opcional)\n        secretKey: Chave secreta S3 (opcional)\n        pathStyle: Usar path-style URLs (necessário para MinIO) (opcional)\n        publicUrl: URL pública personalizada para acessar arquivos (opcional)\n        mediaDelivery: Método de entrega de mídia (base64, s3, both) (opcional)\n        retentionDays: Número de dias para reter arquivos (0 para sem expiração) (opcional)\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 's3-config',
        },
        {
          name: 'get-user-info',
          description:
            'Obtém informações extras sobre usuários no WhatsApp (nome, status, foto, etc.)\n\n    Args:\n        phones: Lista de números de telefone para consultar (obrigatório)\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'get-user-info',
        },
        {
          name: 'check-user',
          description:
            'Verifica se usuários têm conta no WhatsApp (existe e é usuário WhatsApp)\n\n    Args:\n        phones: Lista de números de telefone para verificar (obrigatório)\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'check-user',
        },
        {
          name: 'set-presence',
          description:
            'Define a presença global do usuário no WhatsApp (Available ou Unavailable)\n\n    Args:\n        presence: Status de presença: Available ou Unavailable (obrigatório)\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'set-presence',
        },
        {
          name: 'get-avatar',
          description:
            'Obtém informações sobre fotos de perfil dos usuários no WhatsApp (thumbnail ou foto completa)\n\n    Args:\n        phones: Lista de números de telefone para obter avatares (obrigatório)\n        preview: Se true, retorna thumbnail; se false, retorna foto completa (opcional)\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'get-avatar',
        },
        {
          name: 'get-contacts',
          description:
            'Obtém a lista completa de contatos da conta conectada no WhatsApp\n\n    Args:\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'get-contacts',
        },
        {
          name: 'get-webhook',
          description:
            'Obtém o webhook configurado e os eventos inscritos. Tipos de eventos disponíveis: Message, ReadReceipt, Presence, HistorySync, ChatPresence, All\n\n    Args:\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'get-webhook',
        },
        {
          name: 'set-webhook',
          description:
            'Define o webhook que será usado para POST de informações quando mensagens são recebidas e configura os eventos para se inscrever\n\n    Args:\n        webhook: URL do webhook (obrigatório)\n        events: Lista de eventos para se inscrever: Message, ReadReceipt, Presence, HistorySync, ChatPresence, All (obrigatório)\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'set-webhook',
        },
        {
          name: 'update-webhook',
          description:
            'Atualiza a URL do webhook, eventos e status de ativação\n\n    Args:\n        webhook: Nova URL do webhook (opcional)\n        events: Nova lista de eventos para se inscrever (opcional)\n        active: Se o webhook deve estar ativo ou não (opcional)\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'update-webhook',
        },
        {
          name: 'delete-webhook',
          description:
            'Remove o webhook configurado e limpa os eventos para o usuário\n\n    Args:\n        token: Token de usuário WUZAPI para autenticação (obrigatório)',
          slug: 'delete-webhook',
        },
      ],
    },
    {
      id: 'supersquad-mcp-server',
      name: 'Supersquad MCP Server',
      logoUrl: 'https://supersquad.com/logo.svg',
      description: 'Servidor MCP para integração com o Supersquad',
      url: 'https://supersquad-mcp-589863214062.us-central1.run.app/mcp',
      port: 8082,
      protocol: 'https',
      version: '1.0.0',
      status: McpServerStatus.ACTIVE,
      visibility: Visibility.PUBLIC,
      inMarketplace: true,
      settings: {
        timeout: 15000,
        retries: 2,
        maxConnections: 20,
        rateLimit: 50,
        testMode: true,
        debugMode: true,
      },
      metadata: {
        category: 'testing',
        tags: ['test', 'development', 'debug'],
        features: ['mock_data', 'test_endpoints', 'debug_logs'],
        documentation: 'https://docs.supersquad.com/teste-mcp',
        author: 'Supersquad Team',
        license: 'MIT',
      },
      createdBy: {
        connect: {
          id: firstProfile.id,
        },
      },
      workspace: {
        connect: {
          id: targetWorkspace.id,
        },
      },
      tools: [
        {
          name: 'add-tag-to-thread',
          description:
            "Adiciona uma tag a uma thread. Pega uma tag existente ou cria uma nova se não existir e associa à thread.\n\n    Args:\n        threadId: ID da thread onde a tag será adicionada (obrigatório)\n        tagName: Nome da tag a ser adicionada (obrigatório)\n        tagId: ID da tag existente (alternativa ao tagName)\n        tagColor: Cor da tag (formato hex, ex: '#FF5733')\n        tagDescription: Descrição da tag\n        createIfNotExists: Se deve criar a tag caso não exista. Padrão: true",
          slug: 'add-tag-to-thread',
        },
        {
          name: 'get-contact-new',
          description:
            'When I request I want a contact from the supersquad backend\n\n    Args:\n        query: Prisma where condition to find contacts. Available fields: id, name, email, phone, workspaceId, createdAt, updatedAt, deletedAt, photoUrl.\n        \n        Examples:\n        - { "name": { "contains": "João" } }\n        - { "email": { "equals": "joao@email.com" } }\n        - { "workspaceId": { "equals": "workspace-123" } }\n        - { "createdAt": { "gte": "2024-01-01T00:00:00Z" } }\n        - { "AND": [{ "name": { "contains": "João" } }, { "email": { "not": null } }] }\n        - { "OR": [{ "name": { "contains": "João" } }, { "name": { "contains": "Maria" } }] }\n        \n        String filters: equals, in, notIn, lt, lte, gt, gte, contains, startsWith, endsWith, mode\n        DateTime filters: equals, in, notIn, lt, lte, gt, gte\n        Logical operators: AND, OR, NOT',
          slug: 'get-contact-new',
        },
        {
          name: 'get-raw-contact',
          description:
            "Busca contatos brutos do nicho especificado. Retorna o primeiro contato disponível do nicho de cosméticos ou outro nicho especificado.\n\n    Args:\n        niche: Nicho dos contatos a serem buscados (ex: 'cosmeticos', 'beleza', 'saude'). Se não especificado, busca contatos de cosméticos por padrão.\n        limit: Número máximo de contatos a retornar. Padrão: 1\n        query: Query Prisma para filtrar contatos (JSON string ou objeto)",
          slug: 'get-raw-contact',
        },
        {
          name: 'get-stage',
          description:
            "Busca estágios do pipeline. Retorna informações sobre os estágios disponíveis no sistema, incluindo estágios como 'Contatos Iniciados'.\n\n    Args:\n        stageId: ID específico do estágio a ser buscado\n        stageName: Nome do estágio a ser buscado (ex: 'Contatos Iniciados', 'Qualificação', 'Proposta')\n        projectId: ID do projeto para filtrar estágios\n        workspaceId: ID do workspace para filtrar estágios\n        includeInactive: Se deve incluir estágios inativos. Padrão: false",
          slug: 'get-stage',
        },
        {
          name: 'get-thread',
          description:
            "Busca uma thread ativa ou cria uma nova se não existir. Pega a primeira thread ativa ou cria uma nova thread se não existir nenhuma ativa.\n\n    Args:\n        threadId: ID específico da thread a ser buscada\n        agentId: ID do agente para filtrar threads\n        contactId: ID do contato para filtrar threads\n        status: Status da thread (ex: 'active', 'inactive', 'completed')\n        createIfNotExists: Se deve criar uma nova thread caso não encontre nenhuma ativa. Padrão: true\n        newThreadData: Dados para criar nova thread caso createIfNotExists seja true",
          slug: 'get-thread',
        },
        {
          name: 'move-to-stage',
          description:
            "Move uma thread para um estágio específico do pipeline. Junta as operações de buscar estágio, atualizar thread e alterar status em um comando só.\n\n    Args:\n        threadId: ID da thread a ser movida (obrigatório)\n        stageName: Nome do estágio de destino (ex: 'Contatos Iniciados', 'Qualificação', 'Proposta') (obrigatório)\n        stageId: ID do estágio de destino (alternativa ao stageName)\n        updateStatus: Se deve atualizar o status da thread. Padrão: true\n        newStatus: Novo status da thread. Se não especificado, mantém o status atual\n        additionalData: Dados adicionais para atualizar na thread",
          slug: 'move-to-stage',
        },
        {
          name: 'new-thread',
          description:
            'Cria uma nova thread de conversa. Inicia uma nova conversa com um agente específico.\n\n    Args:\n        agentId: ID do agente que irá gerenciar esta thread (obrigatório)\n        title: Título da thread. Se não fornecido, será gerado automaticamente\n        contactId: ID do contato associado à thread\n        workspaceId: ID do workspace onde a thread será criada\n        additionalData: Dados adicionais da thread em formato JSON',
          slug: 'new-thread',
        },
        {
          name: 'remove-tag-to-thread',
          description:
            'Remove uma tag de uma thread. Remove uma tag específica ou todas as tags de uma thread.\n\n    Args:\n        threadId: ID da thread de onde a tag será removida (obrigatório)\n        tagName: Nome da tag a ser removida\n        tagId: ID da tag a ser removida (alternativa ao tagName)\n        removeAll: Se deve remover todas as tags da thread. Padrão: false',
          slug: 'remove-tag-to-thread',
        },
        {
          name: 'save-new-contact',
          description:
            'Salva um novo contato no sistema. Cria um novo registro de contato com as informações fornecidas.\n\n    Args:\n        name: Nome do contato (obrigatório)\n        email: Email do contato\n        phone: Telefone do contato\n        workspaceId: ID do workspace onde o contato será salvo\n        photoUrl: URL da foto do contato\n        additionalData: Dados adicionais do contato em formato JSON',
          slug: 'save-new-contact',
        },
        {
          name: 'update-thread',
          description:
            "Atualiza uma thread existente. Altera o estágio, status ou outras propriedades de uma thread.\n\n    Args:\n        threadId: ID da thread a ser atualizada (obrigatório)\n        title: Novo título da thread\n        status: Novo status da thread (ex: 'active', 'inactive', 'completed')\n        stageId: ID do novo estágio da thread\n        stageName: Nome do novo estágio da thread (ex: 'Contatos Iniciados')\n        contactId: ID do contato associado à thread\n        agentId: ID do agente responsável pela thread\n        additionalData: Dados adicionais para atualizar na thread",
          slug: 'update-thread',
        },
      ],
    },
  ];

  // Adicionar um servidor privado para o workspace Supersquad
  const privateServer: Prisma.McpServerCreateInput = {
    id: 'supersquad-private-server',
    name: 'Supersquad Private Server',
    description: 'Servidor MCP privado do workspace Supersquad',
    url: 'https://private.supersquad.com/mcp',
    port: 8080,
    protocol: 'https',
    version: '1.0.0',
    status: McpServerStatus.ACTIVE,
    visibility: Visibility.PRIVATE,
    inMarketplace: false,
    workspaceId: targetWorkspace.id,
    createdById: firstProfile.id,
    settings: {
      timeout: 30000,
      retries: 5,
      maxConnections: 100,
    },
    metadata: {
      category: 'private',
      tags: ['supersquad', 'private', 'workspace'],
    },
  };

  mcpServers.push(privateServer);

  // 3. Criar os MCP Servers
  for (const serverData of mcpServers) {
    console.log(`🔧 Criando MCP Server: ${serverData.name}`);

    const mcpServer = await prisma.mcpServer.upsert({
      where: { id: serverData.id },
      update: {
        name: serverData.name,
        description: serverData.description,
        url: serverData.url,
        port: serverData.port,
        protocol: serverData.protocol,
        version: serverData.version,
        status: serverData.status,
        visibility: serverData.visibility,
        settings: serverData.settings,
        metadata: serverData.metadata,
      },
      create: {
        ...serverData,
      },
    });

    console.log(`✅ MCP Server criado: ${mcpServer.name} (${mcpServer.id})`);

    // 4. Criar algumas ferramentas para cada servidor
    const tools = [
      {
        name: 'health_check',
        description: 'Verificar status do servidor',
        inputSchema: {
          type: 'object',
          properties: {},
          required: [],
        },
        outputSchema: {
          type: 'object',
          properties: {
            status: { type: 'string' },
            timestamp: { type: 'string' },
            version: { type: 'string' },
          },
        },
        parameters: {
          timeout: 5000,
        },
      },
      {
        name: 'get_info',
        description: 'Obter informações do servidor',
        inputSchema: {
          type: 'object',
          properties: {},
          required: [],
        },
        outputSchema: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            description: { type: 'string' },
            version: { type: 'string' },
            features: { type: 'array' },
          },
        },
        parameters: {},
      },
    ];

    for (const toolData of tools) {
      const toolId = `${mcpServer.id}-${toolData.name}`;
      await prisma.tool.upsert({
        where: { id: toolId },
        update: {
          description: toolData.description,
          inputSchema: toolData.inputSchema,
          outputSchema: toolData.outputSchema,
          parameters: toolData.parameters,
        },
        create: {
          id: toolId,
          slug:
            toolData.name.toLowerCase().replace(/ /g, '-') +
            '-' +
            Math.random().toString(36).substring(2, 15),
          ...toolData,
        },
      });
    }

    console.log(`✅ Ferramentas criadas para: ${mcpServer.name}`);
  }

  console.log(`\n🎉 Seed de MCP Servers concluído!`);
  console.log(`📊 Total de MCP Servers criados: ${mcpServers.length}`);
  console.log(`🏢 Workspace: ${targetWorkspace.name}`);
  console.log(`👤 Usuário: ${firstProfile.name}\n`);
};

// Executar se chamado diretamente
if (require.main === module) {
  console.log('❌ Este arquivo deve ser executado através do seed principal');
  process.exit(1);
}
