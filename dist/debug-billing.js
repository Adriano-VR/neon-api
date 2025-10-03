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
const stripe_1 = require("././src/stripe");
const prisma = new client_1.PrismaClient();
const stripe = new stripe_1.StripeClient().getClient();
function debugBilling() {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        console.log('🔍 Verificação de sincronização com Stripe\n');
        try {
            console.log('📦 Verificando sincronização de produtos:');
            const localProducts = yield prisma.product.findMany({
                include: {
                    prices: true,
                },
                orderBy: { name: 'asc' }
            });
            for (const product of localProducts) {
                console.log(`\n🏷️  ${product.name}`);
                console.log(`   Local ID: ${product.id}`);
                console.log(`   Stripe Product ID: ${product.stripeProductId || 'N/A'}`);
                let productStatus = '❓';
                if (product.stripeProductId) {
                    try {
                        const stripeProduct = yield stripe.products.retrieve(product.stripeProductId);
                        productStatus = stripeProduct.active ? '✅' : '⚠️ (Inativo)';
                        console.log(`   Status no Stripe: ${productStatus}`);
                        console.log(`   Nome no Stripe: ${stripeProduct.name}`);
                    }
                    catch (error) {
                        productStatus = '❌ (Não encontrado)';
                        console.log(`   Status no Stripe: ${productStatus}`);
                    }
                }
                else {
                    productStatus = '❌ (Sem ID Stripe)';
                    console.log(`   Status no Stripe: ${productStatus}`);
                }
                console.log(`   Preços (${product.prices.length}):`);
                for (const price of product.prices) {
                    let priceStatus = '❓';
                    console.log(`     • ${price.nickname || 'Sem nome'}`);
                    console.log(`       Local ID: ${price.id}`);
                    console.log(`       Stripe Price ID: ${price.stripePriceId || 'N/A'}`);
                    console.log(`       Valor: R$ ${(price.unitAmount / 100).toFixed(2)}`);
                    console.log(`       Tipo: ${price.type}`);
                    if (price.stripePriceId) {
                        try {
                            const stripePrice = yield stripe.prices.retrieve(price.stripePriceId);
                            priceStatus = stripePrice.active ? '✅' : '⚠️ (Inativo)';
                            console.log(`       Status no Stripe: ${priceStatus}`);
                            const stripeAmount = stripePrice.unit_amount || 0;
                            const localAmount = price.unitAmount;
                            const amountMatch = stripeAmount === localAmount;
                            console.log(`       Valor no Stripe: R$ ${(stripeAmount / 100).toFixed(2)} ${amountMatch ? '✅' : '❌'}`);
                            console.log(`       Tipo no Stripe: ${stripePrice.type.toUpperCase()} ${stripePrice.type.toUpperCase() === price.type ? '✅' : '❌'}`);
                        }
                        catch (error) {
                            priceStatus = '❌ (Não encontrado)';
                            console.log(`       Status no Stripe: ${priceStatus}`);
                        }
                    }
                    else {
                        priceStatus = '❌ (Sem ID Stripe)';
                        console.log(`       Status no Stripe: ${priceStatus}`);
                    }
                    console.log('');
                }
            }
            console.log('\n📊 Resumo da Sincronização:');
            const totalProducts = localProducts.length;
            const productsWithStripeId = localProducts.filter(p => p.stripeProductId).length;
            const totalPrices = localProducts.reduce((acc, p) => acc + p.prices.length, 0);
            const pricesWithStripeId = localProducts.reduce((acc, p) => acc + p.prices.filter(pr => pr.stripePriceId).length, 0);
            console.log(`   Produtos locais: ${totalProducts}`);
            console.log(`   Produtos com Stripe ID: ${productsWithStripeId}/${totalProducts} ${productsWithStripeId === totalProducts ? '✅' : '❌'}`);
            console.log(`   Preços locais: ${totalPrices}`);
            console.log(`   Preços com Stripe ID: ${pricesWithStripeId}/${totalPrices} ${pricesWithStripeId === totalPrices ? '✅' : '❌'}`);
            console.log('\n💳 Verificando assinaturas ativas:');
            const subscriptions = yield prisma.billingSubscription.findMany({
                include: {
                    price: {
                        include: {
                            product: true,
                        },
                    },
                    workspace: {
                        select: { name: true, slug: true, id: true }
                    }
                },
                where: { status: 'ACTIVE' }
            });
            for (const sub of subscriptions) {
                console.log(`\n💼 ${sub.workspace.name}:`);
                console.log(`   Plano: ${sub.price.product.name}`);
                console.log(`   Stripe Subscription ID: ${sub.stripeSubscriptionId}`);
                if (sub.stripeSubscriptionId && !sub.stripeSubscriptionId.startsWith('sub_seed_')) {
                    try {
                        const stripeSubscription = yield stripe.subscriptions.retrieve(sub.stripeSubscriptionId);
                        console.log(`   Status no Stripe: ✅ ${stripeSubscription.status.toUpperCase()}`);
                    }
                    catch (error) {
                        console.log(`   Status no Stripe: ❌ Não encontrada`);
                    }
                }
                else {
                    console.log(`   Status no Stripe: ⚠️ Assinatura de seed (mock)`);
                }
            }
            console.log('\n🎯 Recomendações:');
            if (productsWithStripeId < totalProducts) {
                console.log('   ❌ Alguns produtos não têm IDs do Stripe - execute sincronização');
            }
            if (pricesWithStripeId < totalPrices) {
                console.log('   ❌ Alguns preços não têm IDs do Stripe - execute sincronização');
            }
            if (productsWithStripeId === totalProducts && pricesWithStripeId === totalPrices) {
                console.log('   ✅ Todos os produtos e preços estão sincronizados com o Stripe');
            }
        }
        catch (error) {
            console.error('❌ Erro ao verificar sincronização:', error);
            if ((_a = error.message) === null || _a === void 0 ? void 0 : _a.includes('No such')) {
                console.log('\n💡 Dica: Alguns IDs não existem no Stripe. Execute a sincronização.');
            }
        }
        console.log('\n🔍 Verificação concluída');
    });
}
debugBilling()
    .then(() => {
    console.log('\n✅ Debug finalizado');
    process.exit(0);
})
    .catch((error) => {
    console.error('❌ Erro no debug:', error);
    process.exit(1);
});
//# sourceMappingURL=debug-billing.js.map