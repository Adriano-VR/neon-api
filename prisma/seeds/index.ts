import { PrismaClient } from '@prisma/client';
import { seedProfile } from './profile.seed';
import { seedOrganization } from './organization.seed';
import { seedApps } from './apps-seed';
import { seedModels } from './models-providers.seed';
import { seedWorkspace } from './workspace.seed';
import { seedAgents } from './agents-seed';
import { seedChannels } from './channels-seed';
import { seedRawContacts } from './raw-contacts-seed';
import { seedMarketplace } from './marketplace-seed';
import { seedMarketplaceSquads } from './marketplace-squads-seed';
import { seedSquads } from './squads-seed';
import { seedUsersWithWorkspaces } from './users/seed';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando execução dos seeds...');

  try {
    // Seeds básicos
    console.log('\n👤 Criando profile...');
    const profile = await seedProfile(prisma);
    
    console.log('\n🏢 Criando organization...');
    await seedOrganization(prisma, profile.id);
    
    // Seeds de apps e models
    console.log('\n📱 Criando apps...');
    await seedApps(prisma);
    
    console.log('\n🤖 Criando models...');
    await seedModels(prisma);
    
    // Seeds de workspace e conteúdo
    console.log('\n🏢 Criando workspace...');
    const workspace = await seedWorkspace(prisma, profile.id);
    
    console.log('\n🤖 Criando agents...');
    await seedAgents(prisma, workspace.id, profile.id);
    
    console.log('\n📞 Criando channels...');
    await seedChannels(prisma, workspace.id);
    
    console.log('\n📋 Criando raw contacts...');
    await seedRawContacts(prisma, workspace.id);
    
    console.log('\n🛒 Criando marketplace...');
    await seedMarketplace(prisma);
    
    console.log('\n🛒 Criando marketplace squads...');
    await seedMarketplaceSquads(prisma);
    
    console.log('\n👥 Criando squads...');
    await seedSquads();
    
    // Seeds de usuários com workspaces (NOVO)
    console.log('\n👥 Criando usuários com workspaces...');
    await seedUsersWithWorkspaces(prisma);
    
    console.log('\n✅ Todos os seeds foram executados com sucesso!');
  } catch (error) {
    console.error('❌ Erro durante a execução dos seeds:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .catch((e) => {
    console.error('❌ Erro crítico na execução dos seeds:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });