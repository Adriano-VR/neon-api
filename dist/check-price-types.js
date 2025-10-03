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
function checkPriceTypes() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('🔍 Verificando tipos de preços:\n');
        const prices = yield prisma.price.findMany({
            include: {
                product: true,
            },
            orderBy: [
                { product: { name: 'asc' } },
                { unitAmount: 'asc' }
            ]
        });
        console.log('📊 Tipos de preços por produto:');
        prices.forEach(price => {
            console.log(`${price.product.name} - ${price.stripePriceId} - ${price.type} - R$ ${(price.unitAmount / 100).toFixed(2)}`);
            if (price.recurring) {
                console.log(`   Recurring: ${JSON.stringify(price.recurring)}`);
            }
        });
        console.log('\n🎯 Preços Pro detalhados:');
        const proPrices = prices.filter(p => p.product.name === 'Pro');
        proPrices.forEach(price => {
            console.log(`ID: ${price.id}`);
            console.log(`Stripe Price ID: ${price.stripePriceId}`);
            console.log(`Tipo: ${price.type}`);
            console.log(`Recurring: ${JSON.stringify(price.recurring)}`);
            console.log('---');
        });
    });
}
checkPriceTypes().then(() => process.exit(0)).catch(console.error);
//# sourceMappingURL=check-price-types.js.map