import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkPriceTypes() {
  console.log('🔍 Verificando tipos de preços:\n');
  
  const prices = await prisma.price.findMany({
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
  
  // Verificar especificamente preços Pro
  console.log('\n🎯 Preços Pro detalhados:');
  const proPrices = prices.filter(p => p.product.name === 'Pro');
  proPrices.forEach(price => {
    console.log(`ID: ${price.id}`);
    console.log(`Stripe Price ID: ${price.stripePriceId}`);
    console.log(`Tipo: ${price.type}`);
    console.log(`Recurring: ${JSON.stringify(price.recurring)}`);
    console.log('---');
  });
}

checkPriceTypes().then(() => process.exit(0)).catch(console.error);
