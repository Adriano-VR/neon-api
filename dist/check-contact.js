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
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
function checkContact() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const phone = '554896839045';
            console.log('🔍 Verificando contato:', phone);
            const contact = yield prisma.contact.findFirst({
                where: { phone },
                include: {
                    channels: {
                        where: {
                            type: 'WHATSAPP',
                            deletedAt: null,
                        },
                    },
                },
            });
            if (!contact) {
                console.log('❌ Contato não encontrado');
                return;
            }
            console.log('✅ Contato encontrado:');
            console.log('  - ID:', contact.id);
            console.log('  - Nome:', contact.name);
            console.log('  - Phone:', contact.phone);
            console.log('  - Canais:', contact.channels.length);
            contact.channels.forEach((channel, index) => {
                console.log(`  - Canal ${index + 1}:`);
                console.log('    - ID:', channel.id);
                console.log('    - Type:', channel.type);
                console.log('    - Source:', channel.source);
                console.log('    - Created:', channel.createdAt);
            });
            if (contact.channels.length === 0) {
                console.log('⚠️ Contato não tem canais WhatsApp configurados');
            }
        }
        catch (error) {
            console.error('❌ Erro:', error);
        }
        finally {
            yield prisma.$disconnect();
        }
    });
}
checkContact();
//# sourceMappingURL=check-contact.js.map