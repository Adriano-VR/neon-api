/**
 * 🔧 Configuração centralizada do WAHA (WhatsApp HTTP API)
 *
 * Este arquivo centraliza todas as configurações relacionadas ao WAHA
 * para garantir consistência em todos os serviços.
 */

export interface WahaConfig {
  baseUrl: string;
  apiKey: string;
  engine: string;
  timeout: number;
  retryAttempts: number;
  webhookUrl?: string;
  webhookEvents: string[];
}

/**
 * 🎯 Configuração padrão do WAHA
 */
export const wahaConfig: WahaConfig = {
  baseUrl: process.env.WAHA_BASE_URL || 'https://waha.supersquad.app',
  apiKey: process.env.WAHA_API_KEY || 'waha-secure-key-2024',
  engine: process.env.WAHA_ENGINE || 'NOWEB',
  timeout: parseInt(process.env.WAHA_TIMEOUT || '30000'),
  retryAttempts: parseInt(process.env.WAHA_RETRY_ATTEMPTS || '3'),
  webhookUrl: process.env.WAHA_WEBHOOK_URL,
  webhookEvents: ['message', 'session.status', 'connection', 'contacts'],
};

/**
 * 🔐 Headers padrão para requisições ao WAHA
 */
export const wahaHeaders = {
  'X-Api-Key': wahaConfig.apiKey,
  'Content-Type': 'application/json',
};

/**
 * 📝 Configuração padrão para criação de sessões
 */
export const defaultSessionConfig = {
  engine: wahaConfig.engine,
  webhooks: wahaConfig.webhookUrl
    ? [
        {
          url: wahaConfig.webhookUrl,
          events: wahaConfig.webhookEvents,
        },
      ]
    : [
        {
          url: 'https://webhook.site/11111111-1111-1111-1111-11111111',
          events: ['message', 'session.status'],
        },
      ],
  metadata: {
    description: 'Sessão criada via API SuperSquad',
    created_by: 'super-squad-backend',
    created_at: new Date().toISOString(),
  },
};

/**
 * 🔍 Endpoints do WAHA
 */
export const wahaEndpoints = {
  sessions: {
    list: '/api/sessions/',
    create: '/api/sessions/',
    get: (sessionId: string) => `/api/sessions/${sessionId}`,
    update: (sessionId: string) => `/api/sessions/${sessionId}`,
    delete: (sessionId: string) => `/api/sessions/${sessionId}`,
    start: (sessionId: string) => `/api/sessions/${sessionId}/start`,
    stop: (sessionId: string) => `/api/sessions/${sessionId}/stop`,
    restart: (sessionId: string) => `/api/sessions/${sessionId}/restart`,
    logout: (sessionId: string) => `/api/sessions/${sessionId}/logout`,
    screenshot: (sessionId: string) => `/api/sessions/${sessionId}/screenshot`,
    me: (sessionId: string) => `/api/sessions/${sessionId}/me`,
  },
  auth: {
    qr: (sessionId: string) => `/api/${sessionId}/auth/qr`,
    requestCode: (sessionId: string) => `/api/${sessionId}/auth/request-code`,
  },
  messages: {
    sendText: (sessionId: string) => `/api/${sessionId}/send/text`,
    sendMedia: (sessionId: string) => `/api/${sessionId}/send/media`,
    sendLocation: (sessionId: string) => `/api/${sessionId}/send/location`,
    sendContact: (sessionId: string) => `/api/${sessionId}/send/contact`,
    list: (sessionId: string) => `/api/${sessionId}/messages`,
    read: (sessionId: string) => `/api/${sessionId}/messages/read`,
    typing: (sessionId: string) => `/api/${sessionId}/messages/typing`,
  },
  profile: {
    get: (sessionId: string) => `/api/sessions/${sessionId}/me`,
    updatePushName: (sessionId: string) =>
      `/api/sessions/${sessionId}/profile/push-name`,
    updateBusiness: (sessionId: string) =>
      `/api/sessions/${sessionId}/profile/business`,
    picture: (sessionId: string) =>
      `/api/sessions/${sessionId}/profile/picture`,
    status: (sessionId: string) => `/api/sessions/${sessionId}/status`,
    contacts: (sessionId: string) => `/api/sessions/${sessionId}/contacts`,
    chats: (sessionId: string) => `/api/sessions/${sessionId}/chats`,
  },
};

/**
 * 🎨 Cores para logs do WAHA
 */
export const wahaLogColors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

/**
 * 📊 Status possíveis de uma sessão WAHA
 */
export const wahaSessionStatus = {
  STARTING: 'STARTING',
  STARTED: 'STARTED',
  STOPPING: 'STOPPING',
  STOPPED: 'STOPPED',
  WORKING: 'WORKING',
  CONNECTED: 'CONNECTED',
  CONNECTING: 'CONNECTING',
  DISCONNECTED: 'DISCONNECTED',
  QR_READY: 'QR_READY',
  PAIRING: 'PAIRING',
  ERROR: 'ERROR',
} as const;

export type WahaSessionStatusType =
  (typeof wahaSessionStatus)[keyof typeof wahaSessionStatus];

/**
 * 🏭 Engines disponíveis no WAHA
 */
export const wahaEngines = {
  WEBJS: 'WEBJS',
  GOWS: 'GOWS',
  NOWEB: 'NOWEB',
  VENOM: 'VENOM',
} as const;

export type WahaEngineType = (typeof wahaEngines)[keyof typeof wahaEngines];

/**
 * 📝 Tipos de mensagem suportados
 */
export const wahaMessageTypes = {
  TEXT: 'text',
  IMAGE: 'image',
  VIDEO: 'video',
  AUDIO: 'audio',
  DOCUMENT: 'document',
  LOCATION: 'location',
  CONTACT: 'CONTACT',
  STICKER: 'sticker',
} as const;

export type WahaMessageType =
  (typeof wahaMessageTypes)[keyof typeof wahaMessageTypes];

/**
 * 🔧 Função para validar configuração do WAHA
 */
export function validateWahaConfig(): boolean {
  const requiredFields = ['baseUrl', 'apiKey'];

  for (const field of requiredFields) {
    if (!wahaConfig[field as keyof WahaConfig]) {
      console.error(`❌ WAHA Config Error: ${field} is required`);
      return false;
    }
  }

  return true;
}

/**
 * 📝 Função para log colorido do WAHA
 */
export function wahaLog(
  message: string,
  color: keyof typeof wahaLogColors = 'reset',
  emoji?: string,
): void {
  const timestamp = new Date().toISOString();
  const emojiStr = emoji ? `${emoji} ` : '';
  console.log(
    `${wahaLogColors[color]}${wahaLogColors.bright}[${timestamp}] ${emojiStr}${message}${wahaLogColors.reset}`,
  );
}

/**
 * 🔄 Função para retry de requisições
 */
export async function wahaRetry<T>(
  fn: () => Promise<T>,
  maxAttempts: number = wahaConfig.retryAttempts,
  delay: number = 1000,
): Promise<T> {
  let lastError: Error;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      if (attempt < maxAttempts) {
        wahaLog(
          `⚠️ Tentativa ${attempt} falhou, tentando novamente em ${delay}ms...`,
          'yellow',
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay *= 2; // Exponential backoff
      }
    }
  }

  throw lastError!;
}
