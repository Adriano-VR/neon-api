import * as fs from 'fs';
import * as path from 'path';

const seedFilePath = path.join(__dirname, 'prisma/seeds/basic/plans.ts');

async function fixSeedFile() {
  console.log('🔧 Corrigindo arquivo de seed...');
  
  try {
    let content = fs.readFileSync(seedFilePath, 'utf8');
    
    // Padrão para encontrar definições de preços que não têm ...defaultPriceProps
    const pricePattern = /\{\s*\n\s*id:\s*['"`]([^'"`]+)['"`],\s*\n\s*stripePriceId:\s*['"`]([^'"`]+)['"`],\s*\n\s*unitAmount:\s*(\d+),\s*\n\s*unitAmountDecimal:\s*['"`]([^'"`]+)['"`],\s*\n\s*lookupKey:\s*['"`]([^'"`]+)['"`],\s*\n\s*nickname:\s*['"`]([^'"`]+)['"`],/g;
    
    // Substituir todos os preços que não têm ...defaultPriceProps
    content = content.replace(pricePattern, (match, id, stripePriceId, unitAmount, unitAmountDecimal, lookupKey, nickname) => {
      // Se já tem ...defaultPriceProps, não alterar
      if (match.includes('...defaultPriceProps')) {
        return match;
      }
      
      // Adicionar ...defaultPriceProps e currency: 'BRL'
      return `{
          id: '${id}',
          stripePriceId: '${stripePriceId}',
          unitAmount: ${unitAmount},
          unitAmountDecimal: '${unitAmountDecimal}',
          lookupKey: '${lookupKey}',
          nickname: '${nickname}',
          ...defaultPriceProps,
          currency: 'BRL', // Sobrescrever para BRL`;
    });
    
    // Salvar arquivo
    fs.writeFileSync(seedFilePath, content, 'utf8');
    
    console.log('✅ Arquivo de seed corrigido com sucesso!');
    console.log('📄 Localização:', seedFilePath);
    
  } catch (error) {
    console.error('❌ Erro ao corrigir arquivo de seed:', error);
    throw error;
  }
}

fixSeedFile().then(() => {
  console.log('🎉 Correção concluída!');
}).catch(console.error);
