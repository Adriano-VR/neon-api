#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const seedContacts = async (workspaceId: string, profileName: string) => {
  console.log(`📞 Criando contatos para ${profileName}...`);
  
  const contactsData = [
    {
      name: 'Ana Costa',
      email: 'ana.costa@email.com',
      phone: '+5511999999991',
      photoUrl:
        'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    },
    {
      name: 'Carlos Rodrigues',
      email: 'carlos.rodrigues@email.com',
      phone: '+5511999999992',
      photoUrl:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    },
    {
      name: 'Fernanda Lima',
      email: 'fernanda.lima@email.com',
      phone: '+5511999999993',
      photoUrl:
        'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    },
  ];

  for (const contactData of contactsData) {
    await prisma.contact.create({
      data: {
        ...contactData,
        workspaceId: workspaceId,
      },
    });
  }
  
  console.log(`✅ ${contactsData.length} contatos criados`);
};

// Executar se chamado diretamente
if (require.main === module) {
  console.log('❌ Este arquivo deve ser executado através do seed principal');
  process.exit(1);
}
