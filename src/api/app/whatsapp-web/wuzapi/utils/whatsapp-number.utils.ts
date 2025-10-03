/**
 * 🔧 Utilitários para números do WhatsApp
 * 
 * Funções utilitárias para manipulação de números do WhatsApp
 */

/**
 * Remove caracteres desnecessários do número do WhatsApp
 * @param whatsappNumber - Número do WhatsApp para sanitizar
 * @returns Número sanitizado
 */
export function sanitizeWhatsAppNumber(whatsappNumber: string): string {
    if (!whatsappNumber) {
        return '';
    }

    // Remove o sufixo @s.whatsapp.net
    let cleanNumber = whatsappNumber.replace('@s.whatsapp.net', '');

    // Remove o sinal de "+" se presente
    cleanNumber = cleanNumber.replace('+', '');

    // Remove o sufixo após os dois pontos (ex: ":94" em "554896839045:94")
    cleanNumber = cleanNumber.split(':')[0];

    return cleanNumber;
}