import { PrismaClient, ChannelType } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

export async function seedChannels(prisma: PrismaClient, workspaceId: string) {
  console.log('📞 [Channels Seed] Iniciando seed de canais de comunicação...\n');

  // Criar contatos de exemplo
  const contacts = [
    {
      name: 'João Silva',
      email: 'joao.silva@exemplo.com',
      phone: '+5511999999999',
      channels: [
        {
          type: ChannelType.WHATSAPP,
          source: '+5511999999999',
          isPrimary: true,
          isVerified: true,
          metadata: { name: 'João Silva', business: false }
        },
        {
          type: ChannelType.EMAIL,
          source: 'joao.silva@exemplo.com',
          isPrimary: false,
          isVerified: true,
          metadata: { verified: true }
        },
        {
          type: ChannelType.INSTAGRAM,
          source: '@joao.silva',
          isPrimary: false,
          isVerified: false,
          metadata: { followers: 1200, verified: false }
        }
      ]
    },
    {
      name: 'Maria Santos',
      email: 'maria.santos@empresa.com',
      phone: '+5511888888888',
      channels: [
        {
          type: ChannelType.WHATSAPP,
          source: '+5511888888888',
          isPrimary: true,
          isVerified: true,
          metadata: { name: 'Maria Santos', business: true }
        },
        {
          type: ChannelType.EMAIL,
          source: 'maria.santos@empresa.com',
          isPrimary: false,
          isVerified: true,
          metadata: { verified: true, company: 'Empresa XYZ' }
        },
        {
          type: ChannelType.LINKEDIN,
          source: 'maria-santos-123',
          isPrimary: false,
          isVerified: true,
          metadata: { profile: 'linkedin.com/in/maria-santos-123', connections: 500 }
        }
      ]
    },
    {
      name: 'Carlos Rodrigues',
      email: 'carlos.rodrigues@startup.com',
      phone: '+5511777777777',
      channels: [
        {
          type: ChannelType.WHATSAPP,
          source: '+5511777777777',
          isPrimary: true,
          isVerified: false,
          metadata: { name: 'Carlos', business: false }
        },
        {
          type: ChannelType.TELEGRAM,
          source: '@carlos_oliveira',
          isPrimary: false,
          isVerified: false,
          metadata: { username: '@carlos_oliveira' }
        }
      ]
    }
  ];

  let createdContacts = 0;
  let createdChannels = 0;
  let errorCount = 0;

  for (const contactData of contacts) {
    try {
      console.log(`🔄 Processando contato: ${contactData.name}`);

      // Criar contato
      const contact = await prisma.contact.upsert({
        where: { 
          id: uuidv4() // Como não temos um campo único, usamos ID gerado
        },
        update: {},
        create: {
          name: contactData.name,
          email: contactData.email,
          phone: contactData.phone,
          workspaceId: workspaceId,
        },
      });

      console.log(`✅ Contato criado: ${contact.name}`);

      // Criar canais para o contato
      for (const channelData of contactData.channels) {
        const channel = await prisma.channel.upsert({
          where: { 
            id: uuidv4()
          },
          update: {},
          create: {
            type: channelData.type,
            source: channelData.source,
            isActive: true,
            isVerified: channelData.isVerified,
            isPrimary: channelData.isPrimary,
            metadata: channelData.metadata,
            contactId: contact.id,
          },
        });

        console.log(`   📞 Canal criado: ${channel.type} - ${channel.source}`);
        createdChannels++;
      }

      createdContacts++;

    } catch (error) {
      console.error(`❌ Erro ao processar ${contactData.name}:`, error);
      errorCount++;
    }
  }

  // Criar canais para RawContact também
  console.log('\n🔄 Criando canais para RawContact...');
  
  const rawContacts = await prisma.rawContact.findMany({
    take: 2 // Pegar apenas 2 para exemplo
  });

  for (const rawContact of rawContacts) {
    try {
      // Criar canal WhatsApp para RawContact
      const channel = await prisma.channel.upsert({
        where: { 
          id: uuidv4()
        },
        update: {},
        create: {
          type: ChannelType.WHATSAPP,
          source: rawContact.phone || '+5511000000000',
          isActive: true,
          isVerified: false,
          isPrimary: true,
          metadata: { 
            name: rawContact.name,
            company: rawContact.company,
            source: rawContact.source
          },
          rawContactId: rawContact.id,
        },
      });

      console.log(`   📞 Canal RawContact criado: ${channel.type} - ${channel.source}`);
      createdChannels++;

    } catch (error) {
      console.error(`❌ Erro ao processar RawContact ${rawContact.name}:`, error);
      errorCount++;
    }
  }

  console.log('\n📊 Resumo do seed:');
  console.log(`✅ Contatos criados: ${createdContacts}`);
  console.log(`✅ Canais criados: ${createdChannels}`);
  console.log(`❌ Erros: ${errorCount}`);
  console.log(`📁 Total processado: ${contacts.length} contatos + ${rawContacts.length} raw contacts`);
}


