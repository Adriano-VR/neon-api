import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkContact() {
  try {
    const phone = '554896839045';
    
    console.log('🔍 Verificando contato:', phone);
    
    const contact = await prisma.contact.findFirst({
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

  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkContact();
