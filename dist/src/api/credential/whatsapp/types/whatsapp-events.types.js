"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaileysDataFormatter = exports.WhatsAppEventType = void 0;
exports.isMessagesUpsertEvent = isMessagesUpsertEvent;
exports.isValidWhatsAppMessage = isValidWhatsAppMessage;
exports.isValidBaileysMessage = isValidBaileysMessage;
exports.isValidBaileysWebSocketEvent = isValidBaileysWebSocketEvent;
var WhatsAppEventType;
(function (WhatsAppEventType) {
    WhatsAppEventType["MESSAGES_UPSERT"] = "messages.upsert";
    WhatsAppEventType["CHATS_UPDATE"] = "chats.update";
    WhatsAppEventType["CHATS_UPSERT"] = "chats.upsert";
    WhatsAppEventType["CONTACTS_UPDATE"] = "contacts.update";
    WhatsAppEventType["CONNECTION_UPDATE"] = "connection.update";
    WhatsAppEventType["MESSAGING_HISTORY_SET"] = "messaging-history.set";
    WhatsAppEventType["PRESENCE_UPDATE"] = "presence.update";
})(WhatsAppEventType || (exports.WhatsAppEventType = WhatsAppEventType = {}));
function isMessagesUpsertEvent(data) {
    return (data &&
        Array.isArray(data.messages) &&
        typeof data.type === 'string' &&
        ['notify', 'append', 'prepend'].includes(data.type));
}
function isValidWhatsAppMessage(message) {
    return (message &&
        message.key &&
        typeof message.key.remoteJid === 'string' &&
        typeof message.key.fromMe === 'boolean' &&
        typeof message.key.id === 'string' &&
        typeof message.messageTimestamp === 'number' &&
        message.message);
}
function isValidBaileysMessage(message) {
    return (message &&
        message.key &&
        typeof message.key.remoteJid === 'string' &&
        typeof message.key.fromMe === 'boolean' &&
        typeof message.key.id === 'string' &&
        (typeof message.messageTimestamp === 'number' ||
            (message.messageTimestamp &&
                typeof message.messageTimestamp.low === 'number')));
}
class BaileysDataFormatter {
    static convertBaileysTimestamp(timestamp) {
        if (typeof timestamp === 'number') {
            return timestamp;
        }
        return timestamp.low;
    }
    static extractPhoneNumber(remoteJid) {
        return remoteJid.replace('@s.whatsapp.net', '').replace('@c.us', '');
    }
    static getContentType(messageInfo) {
        if (messageInfo.messageStubType !== undefined) {
            return 'TEXT';
        }
        if (!messageInfo.message) {
            return 'TEXT';
        }
        if (messageInfo.message.conversation) {
            return 'TEXT';
        }
        if (messageInfo.message.imageMessage) {
            return 'IMAGE';
        }
        if (messageInfo.message.videoMessage) {
            return 'VIDEO';
        }
        if (messageInfo.message.audioMessage) {
            return 'AUDIO';
        }
        if (messageInfo.message.documentMessage) {
            return 'FILE';
        }
        return 'TEXT';
    }
    static extractTextContent(messageInfo) {
        console.log('messageInfo', messageInfo);
        console.log('messageInfo.messageStubType', messageInfo.messageStubType);
        if (typeof messageInfo.messageStubType === 'number' &&
            !Number.isNaN(messageInfo.messageStubType)) {
            console.log('É um messageStub', messageInfo.messageStubType);
            const stubParams = messageInfo.messageStubParameters || [];
            return `[Sistema] Tipo: ${messageInfo.messageStubType}, Parâmetros: ${stubParams.join(', ')}`;
        }
        if (!messageInfo.message) {
            return '[Mensagem sem conteúdo]';
        }
        return messageInfo.message.conversation || '[Mensagem não textual]';
    }
    static formatToWebhookRequest(messageInfo, sessionId) {
        const phoneNumber = this.extractPhoneNumber(messageInfo.key.remoteJid);
        const timestamp = this.convertBaileysTimestamp(messageInfo.messageTimestamp);
        const contentType = this.getContentType(messageInfo);
        const textContent = this.extractTextContent(messageInfo);
        const isMe = messageInfo.key.fromMe;
        const sender = isMe
            ? {
                entity: 'CONTACT',
                identifier: phoneNumber,
                app: 'WHATSAPP_WEB',
            }
            : {
                entity: 'CONTACT',
                identifier: phoneNumber,
                app: 'WHATSAPP_WEB',
            };
        const destination = isMe
            ? {
                entity: 'CONTACT',
                identifier: phoneNumber,
                app: 'WHATSAPP_WEB',
            }
            : {
                entity: 'AGENT',
                identifier: sessionId,
                app: 'WHATSAPP_WEB',
            };
        const dataToReturn = {
            session_id: sessionId,
            sender,
            destination,
            content: {
                type: contentType,
                payload: {
                    text: textContent,
                },
            },
            metadata: {
                messageId: messageInfo.key.id,
                fromMe: messageInfo.key.fromMe,
                remoteJid: messageInfo.key.remoteJid,
                isMentionedInStatus: messageInfo.isMentionedInStatus || false,
                originalTimestamp: messageInfo.messageTimestamp,
                pushName: messageInfo.pushName,
                messageStubType: messageInfo.messageStubType,
                messageStubParameters: messageInfo.messageStubParameters,
                verifiedBizName: messageInfo.verifiedBizName,
            },
            timestamp: new Date(timestamp * 1000).toISOString(),
        };
        console.log('dataToReturn', dataToReturn);
        return dataToReturn;
    }
    static processWebSocketEvent(event, sessionId) {
        return event.messages.map((message) => this.formatToWebhookRequest(message, sessionId));
    }
    static processLastMessage(event, sessionId) {
        if (!event.messages || event.messages.length === 0) {
            return null;
        }
        const validMessages = event.messages.filter(isValidBaileysMessage);
        console.log('validMessages', validMessages);
        if (validMessages.length === 0) {
            return null;
        }
        if (validMessages.length === 1) {
            console.log('Somente uma mensagem válida');
            return this.formatToWebhookRequest(validMessages[0], sessionId);
        }
        const latestMessage = validMessages.reduce((latest, current) => {
            const latestTimestamp = this.convertBaileysTimestamp(latest.messageTimestamp);
            const currentTimestamp = this.convertBaileysTimestamp(current.messageTimestamp);
            return currentTimestamp > latestTimestamp ? current : latest;
        });
        return this.formatToWebhookRequest(latestMessage, sessionId);
    }
}
exports.BaileysDataFormatter = BaileysDataFormatter;
function isValidBaileysWebSocketEvent(data) {
    return (data &&
        Array.isArray(data.messages) &&
        typeof data.type === 'string' &&
        ['notify', 'append', 'prepend'].includes(data.type));
}
//# sourceMappingURL=whatsapp-events.types.js.map