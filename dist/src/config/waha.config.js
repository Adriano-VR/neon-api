"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.wahaMessageTypes = exports.wahaEngines = exports.wahaSessionStatus = exports.wahaLogColors = exports.wahaEndpoints = exports.defaultSessionConfig = exports.wahaHeaders = exports.wahaConfig = void 0;
exports.validateWahaConfig = validateWahaConfig;
exports.wahaLog = wahaLog;
exports.wahaRetry = wahaRetry;
exports.wahaConfig = {
    baseUrl: process.env.WAHA_BASE_URL || 'https://waha.supersquad.app',
    apiKey: process.env.WAHA_API_KEY || 'waha-secure-key-2024',
    engine: process.env.WAHA_ENGINE || 'NOWEB',
    timeout: parseInt(process.env.WAHA_TIMEOUT || '30000'),
    retryAttempts: parseInt(process.env.WAHA_RETRY_ATTEMPTS || '3'),
    webhookUrl: process.env.WAHA_WEBHOOK_URL,
    webhookEvents: ['message', 'session.status', 'connection', 'contacts'],
};
exports.wahaHeaders = {
    'X-Api-Key': exports.wahaConfig.apiKey,
    'Content-Type': 'application/json',
};
exports.defaultSessionConfig = {
    engine: exports.wahaConfig.engine,
    webhooks: exports.wahaConfig.webhookUrl
        ? [
            {
                url: exports.wahaConfig.webhookUrl,
                events: exports.wahaConfig.webhookEvents,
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
exports.wahaEndpoints = {
    sessions: {
        list: '/api/sessions/',
        create: '/api/sessions/',
        get: (sessionId) => `/api/sessions/${sessionId}`,
        update: (sessionId) => `/api/sessions/${sessionId}`,
        delete: (sessionId) => `/api/sessions/${sessionId}`,
        start: (sessionId) => `/api/sessions/${sessionId}/start`,
        stop: (sessionId) => `/api/sessions/${sessionId}/stop`,
        restart: (sessionId) => `/api/sessions/${sessionId}/restart`,
        logout: (sessionId) => `/api/sessions/${sessionId}/logout`,
        screenshot: (sessionId) => `/api/sessions/${sessionId}/screenshot`,
        me: (sessionId) => `/api/sessions/${sessionId}/me`,
    },
    auth: {
        qr: (sessionId) => `/api/${sessionId}/auth/qr`,
        requestCode: (sessionId) => `/api/${sessionId}/auth/request-code`,
    },
    messages: {
        sendText: (sessionId) => `/api/${sessionId}/send/text`,
        sendMedia: (sessionId) => `/api/${sessionId}/send/media`,
        sendLocation: (sessionId) => `/api/${sessionId}/send/location`,
        sendContact: (sessionId) => `/api/${sessionId}/send/contact`,
        list: (sessionId) => `/api/${sessionId}/messages`,
        read: (sessionId) => `/api/${sessionId}/messages/read`,
        typing: (sessionId) => `/api/${sessionId}/messages/typing`,
    },
    profile: {
        get: (sessionId) => `/api/sessions/${sessionId}/me`,
        updatePushName: (sessionId) => `/api/sessions/${sessionId}/profile/push-name`,
        updateBusiness: (sessionId) => `/api/sessions/${sessionId}/profile/business`,
        picture: (sessionId) => `/api/sessions/${sessionId}/profile/picture`,
        status: (sessionId) => `/api/sessions/${sessionId}/status`,
        contacts: (sessionId) => `/api/sessions/${sessionId}/contacts`,
        chats: (sessionId) => `/api/sessions/${sessionId}/chats`,
    },
};
exports.wahaLogColors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
};
exports.wahaSessionStatus = {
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
};
exports.wahaEngines = {
    WEBJS: 'WEBJS',
    GOWS: 'GOWS',
    NOWEB: 'NOWEB',
    VENOM: 'VENOM',
};
exports.wahaMessageTypes = {
    TEXT: 'text',
    IMAGE: 'image',
    VIDEO: 'video',
    AUDIO: 'audio',
    DOCUMENT: 'document',
    LOCATION: 'location',
    CONTACT: 'CONTACT',
    STICKER: 'sticker',
};
function validateWahaConfig() {
    const requiredFields = ['baseUrl', 'apiKey'];
    for (const field of requiredFields) {
        if (!exports.wahaConfig[field]) {
            console.error(`❌ WAHA Config Error: ${field} is required`);
            return false;
        }
    }
    return true;
}
function wahaLog(message, color = 'reset', emoji) {
    const timestamp = new Date().toISOString();
    const emojiStr = emoji ? `${emoji} ` : '';
    console.log(`${exports.wahaLogColors[color]}${exports.wahaLogColors.bright}[${timestamp}] ${emojiStr}${message}${exports.wahaLogColors.reset}`);
}
function wahaRetry(fn_1) {
    return __awaiter(this, arguments, void 0, function* (fn, maxAttempts = exports.wahaConfig.retryAttempts, delay = 1000) {
        let lastError;
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                return yield fn();
            }
            catch (error) {
                lastError = error;
                if (attempt < maxAttempts) {
                    wahaLog(`⚠️ Tentativa ${attempt} falhou, tentando novamente em ${delay}ms...`, 'yellow');
                    yield new Promise((resolve) => setTimeout(resolve, delay));
                    delay *= 2;
                }
            }
        }
        throw lastError;
    });
}
//# sourceMappingURL=waha.config.js.map