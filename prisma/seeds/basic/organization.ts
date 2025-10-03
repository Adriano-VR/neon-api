#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const seedOrganization = async (createdById: string) => {
  console.log('🏢 Criando organização de exemplo...');
  
  const organization = await prisma.organization.upsert({
    where: { id: 'seed-org-1' },
    update: {},
    create: {
      id: 'seed-org-1',
      name: 'Organização de Exemplo',
      slug: 'org-exemplo',
      inviteCode: 'ORG123',
      createdById: createdById,
    },
  });
  
  console.log(`✅ Organização criada: ${organization.name}`);
  return organization;
};

// Executar se chamado diretamente
if (require.main === module) {
  console.log('❌ Este arquivo deve ser executado através do seed principal');
  process.exit(1);
}
