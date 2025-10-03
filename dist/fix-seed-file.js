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
const fs = require("fs");
const path = require("path");
const seedFilePath = path.join(__dirname, 'prisma/seeds/basic/plans.ts');
function fixSeedFile() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('🔧 Corrigindo arquivo de seed...');
        try {
            let content = fs.readFileSync(seedFilePath, 'utf8');
            const pricePattern = /\{\s*\n\s*id:\s*['"`]([^'"`]+)['"`],\s*\n\s*stripePriceId:\s*['"`]([^'"`]+)['"`],\s*\n\s*unitAmount:\s*(\d+),\s*\n\s*unitAmountDecimal:\s*['"`]([^'"`]+)['"`],\s*\n\s*lookupKey:\s*['"`]([^'"`]+)['"`],\s*\n\s*nickname:\s*['"`]([^'"`]+)['"`],/g;
            content = content.replace(pricePattern, (match, id, stripePriceId, unitAmount, unitAmountDecimal, lookupKey, nickname) => {
                if (match.includes('...defaultPriceProps')) {
                    return match;
                }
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
            fs.writeFileSync(seedFilePath, content, 'utf8');
            console.log('✅ Arquivo de seed corrigido com sucesso!');
            console.log('📄 Localização:', seedFilePath);
        }
        catch (error) {
            console.error('❌ Erro ao corrigir arquivo de seed:', error);
            throw error;
        }
    });
}
fixSeedFile().then(() => {
    console.log('🎉 Correção concluída!');
}).catch(console.error);
//# sourceMappingURL=fix-seed-file.js.map