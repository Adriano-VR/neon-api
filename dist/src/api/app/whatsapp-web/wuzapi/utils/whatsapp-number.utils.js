"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sanitizeWhatsAppNumber = sanitizeWhatsAppNumber;
function sanitizeWhatsAppNumber(whatsappNumber) {
    if (!whatsappNumber) {
        return '';
    }
    let cleanNumber = whatsappNumber.replace('@s.whatsapp.net', '');
    cleanNumber = cleanNumber.replace('+', '');
    cleanNumber = cleanNumber.split(':')[0];
    return cleanNumber;
}
//# sourceMappingURL=whatsapp-number.utils.js.map