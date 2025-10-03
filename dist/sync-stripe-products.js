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
exports.syncStripeProducts = syncStripeProducts;
const client_1 = require("@prisma/client");
const stripe_1 = require("./src/stripe");
const prisma = new client_1.PrismaClient();
const stripe = new stripe_1.StripeClient().getClient();
const plansData = [
    {
        name: 'Free',
        slug: 'free',
        description: 'Plano gratuito com funcionalidades básicas',
        prices: [
            {
                nickname: 'Free Monthly',
                currency: 'usd',
                unitAmount: 0,
                interval: 'month',
                type: 'RECURRING',
            },
            {
                nickname: 'Free Annual',
                currency: 'usd',
                unitAmount: 0,
                interval: 'year',
                type: 'RECURRING',
            },
        ],
    },
    {
        name: 'Plus',
        slug: 'plus',
        description: 'Plano Plus com mais funcionalidades',
        prices: [
            {
                nickname: 'Plus Monthly',
                currency: 'usd',
                unitAmount: 1000,
                interval: 'month',
                type: 'RECURRING',
            },
            {
                nickname: 'Plus Annual',
                currency: 'usd',
                unitAmount: 10000,
                interval: 'year',
                type: 'RECURRING',
            },
        ],
    },
    {
        name: 'Plus+',
        slug: 'plus-plus',
        description: 'Plano Plus+ com funcionalidades avançadas',
        prices: [
            {
                nickname: 'Plus+ Monthly',
                currency: 'usd',
                unitAmount: 6000,
                interval: 'month',
                type: 'RECURRING',
            },
            {
                nickname: 'Plus+ Annual',
                currency: 'usd',
                unitAmount: 60000,
                interval: 'year',
                type: 'RECURRING',
            },
        ],
    },
    {
        name: 'Pro',
        slug: 'pro',
        description: 'Plano Pro com todas as funcionalidades',
        prices: [
            {
                nickname: 'Pro Monthly',
                currency: 'usd',
                unitAmount: 20000,
                interval: 'month',
                type: 'RECURRING',
            },
            {
                nickname: 'Pro Annual',
                currency: 'usd',
                unitAmount: 200000,
                interval: 'year',
                type: 'RECURRING',
            },
        ],
    },
];
function syncStripeProducts() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('🔄 Iniciando sincronização com Stripe...\n');
        const syncResults = [];
        for (const planData of plansData) {
            console.log(`📦 Processando produto: ${planData.name}`);
            let stripeProduct;
            try {
                const existingProducts = yield stripe.products.list({
                    limit: 100,
                });
                const existingProduct = existingProducts.data.find(p => p.name.toLowerCase() === planData.name.toLowerCase());
                if (existingProduct) {
                    console.log(`   ✅ Produto já existe no Stripe: ${existingProduct.id}`);
                    if (!existingProduct.active) {
                        console.log(`   🔄 Ativando produto inativo...`);
                        stripeProduct = yield stripe.products.update(existingProduct.id, {
                            active: true,
                        });
                        console.log(`   ✅ Produto ativado: ${existingProduct.id}`);
                    }
                    else {
                        stripeProduct = existingProduct;
                    }
                }
                else {
                    console.log(`   🆕 Criando novo produto no Stripe...`);
                    stripeProduct = yield stripe.products.create({
                        name: planData.name,
                        description: planData.description,
                        active: true,
                        metadata: {
                            slug: planData.slug,
                            source: 'supersquad-seed',
                        },
                    });
                    console.log(`   ✅ Produto criado: ${stripeProduct.id}`);
                }
            }
            catch (error) {
                console.error(`   ❌ Erro ao processar produto ${planData.name}:`, error);
                continue;
            }
            const productPrices = [];
            for (const priceData of planData.prices) {
                console.log(`   💰 Processando preço: ${priceData.nickname}`);
                try {
                    const existingPrices = yield stripe.prices.list({
                        product: stripeProduct.id,
                        limit: 100,
                    });
                    const existingPrice = existingPrices.data.find(p => {
                        var _a;
                        return p.nickname === priceData.nickname ||
                            (p.unit_amount === priceData.unitAmount &&
                                ((_a = p.recurring) === null || _a === void 0 ? void 0 : _a.interval) === priceData.interval);
                    });
                    let stripePrice;
                    if (existingPrice) {
                        console.log(`     ✅ Preço já existe: ${existingPrice.id}`);
                        stripePrice = existingPrice;
                    }
                    else {
                        console.log(`     🆕 Criando novo preço...`);
                        stripePrice = yield stripe.prices.create({
                            product: stripeProduct.id,
                            unit_amount: priceData.unitAmount,
                            currency: priceData.currency,
                            nickname: priceData.nickname,
                            active: true,
                            recurring: {
                                interval: priceData.interval,
                            },
                            metadata: {
                                source: 'supersquad-seed',
                            },
                        });
                        console.log(`     ✅ Preço criado: ${stripePrice.id}`);
                    }
                    productPrices.push({
                        nickname: priceData.nickname,
                        stripePriceId: stripePrice.id,
                        unitAmount: priceData.unitAmount,
                    });
                }
                catch (error) {
                    console.error(`     ❌ Erro ao processar preço ${priceData.nickname}:`, error);
                }
            }
            syncResults.push({
                productName: planData.name,
                stripeProductId: stripeProduct.id,
                prices: productPrices,
            });
            console.log(`   ✅ Produto ${planData.name} sincronizado com ${productPrices.length} preços\n`);
        }
        console.log('💾 Atualizando banco de dados com IDs reais...\n');
        for (const result of syncResults) {
            console.log(`📝 Atualizando produto: ${result.productName}`);
            const localProduct = yield prisma.product.findFirst({
                where: {
                    name: {
                        equals: result.productName,
                        mode: 'insensitive',
                    },
                },
                include: { prices: true },
            });
            if (!localProduct) {
                console.log(`   ⚠️ Produto local não encontrado: ${result.productName}`);
                continue;
            }
            yield prisma.product.update({
                where: { id: localProduct.id },
                data: { stripeProductId: result.stripeProductId },
            });
            console.log(`   ✅ Produto atualizado com Stripe ID: ${result.stripeProductId}`);
            for (const priceResult of result.prices) {
                const localPrice = localProduct.prices.find(p => p.nickname === priceResult.nickname ||
                    p.unitAmount === priceResult.unitAmount);
                if (localPrice) {
                    if (localPrice.stripePriceId !== priceResult.stripePriceId) {
                        yield prisma.price.update({
                            where: { id: localPrice.id },
                            data: { stripePriceId: priceResult.stripePriceId },
                        });
                        console.log(`     ✅ Preço "${priceResult.nickname}" atualizado: ${priceResult.stripePriceId}`);
                    }
                    else {
                        console.log(`     ✅ Preço "${priceResult.nickname}" já sincronizado: ${priceResult.stripePriceId}`);
                    }
                }
                else {
                    console.log(`     ⚠️ Preço local não encontrado: ${priceResult.nickname}`);
                }
            }
            console.log('');
        }
        console.log('📊 Resumo da Sincronização:');
        console.log(`   ✅ ${syncResults.length} produtos sincronizados`);
        const totalPrices = syncResults.reduce((acc, r) => acc + r.prices.length, 0);
        console.log(`   ✅ ${totalPrices} preços sincronizados`);
        console.log('\n🎉 Sincronização concluída com sucesso!');
        return syncResults;
    });
}
if (require.main === module) {
    syncStripeProducts()
        .then(() => {
        console.log('\n✅ Sincronização finalizada');
        process.exit(0);
    })
        .catch((error) => {
        console.error('\n❌ Erro na sincronização:', error);
        process.exit(1);
    })
        .finally(() => {
        prisma.$disconnect();
    });
}
//# sourceMappingURL=sync-stripe-products.js.map