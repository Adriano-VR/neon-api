import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

export async function seedRawContacts(prisma: PrismaClient, workspaceId: string) {
  console.log('📞 [Raw Contacts Seed] Iniciando seed de contatos frios...\n');

  // Exemplos de contatos frios
  const rawContacts = [
    {
      name: 'João Silva',
      email: 'joao.silva@empresa.com.br',
      phone: '+55 11 99999-1111',
      company: 'Tech Solutions Ltda',
      position: 'CEO',
      industry: 'Tecnologia',
      source: 'LinkedIn',
      status: 'cold',
      notes: 'Interessado em soluções de automação para startup',
      tags: ['startup', 'tecnologia', 'ceo'],
      score: 25,
      linkedinUrl: 'https://linkedin.com/in/joao-silva',
      website: 'https://techsolutions.com.br',
      location: 'São Paulo, SP',
      size: 'startup',
      budget: 'medium',
      timeline: '1-3 months',
    },
    {
      name: 'Maria Santos',
      email: 'maria.santos@consultoria.com',
      phone: '+55 21 98888-2222',
      company: 'Consultoria Empresarial',
      position: 'Diretora de Marketing',
      industry: 'Consultoria',
      source: 'Website',
      status: 'warm',
      notes: 'Já demonstrou interesse em webinar sobre IA',
      tags: ['marketing', 'consultoria', 'interessado'],
      score: 65,
      linkedinUrl: 'https://linkedin.com/in/maria-santos',
      website: 'https://consultoriaempresarial.com',
      location: 'Rio de Janeiro, RJ',
      size: 'small',
      budget: 'high',
      timeline: 'immediate',
    },
    {
      name: 'Carlos Rodrigues',
      email: 'carlos.rodrigues@industria.com',
      phone: '+55 31 97777-3333',
      company: 'Indústria Metalúrgica',
      position: 'Gerente de Operações',
      industry: 'Indústria',
      source: 'Evento',
      status: 'hot',
      notes: 'Participou do evento e solicitou proposta',
      tags: ['indústria', 'operações', 'proposta'],
      score: 85,
      linkedinUrl: 'https://linkedin.com/in/carlos-oliveira',
      website: 'https://industriametalurgica.com',
      location: 'Belo Horizonte, MG',
      size: 'large',
      budget: 'high',
      timeline: 'immediate',
    },
    {
      name: 'Ana Costa',
      email: 'ana.costa@startup.com',
      phone: '+55 41 96666-4444',
      company: 'Startup Inovadora',
      position: 'CTO',
      industry: 'Tecnologia',
      source: 'Referência',
      status: 'cold',
      notes: 'Indicada por cliente satisfeito',
      tags: ['startup', 'tecnologia', 'referência'],
      score: 30,
      linkedinUrl: 'https://linkedin.com/in/ana-costa',
      website: 'https://startupinovadora.com',
      location: 'Curitiba, PR',
      size: 'startup',
      budget: 'low',
      timeline: '3-6 months',
    },
    {
      name: 'Roberto Lima',
      email: 'roberto.lima@varejo.com',
      phone: '+55 51 95555-5555',
      company: 'Rede de Varejo',
      position: 'Diretor de TI',
      industry: 'Varejo',
      source: 'Cold Email',
      status: 'warm',
      notes: 'Respondeu ao email de prospecting',
      tags: ['varejo', 'ti', 'email'],
      score: 45,
      linkedinUrl: 'https://linkedin.com/in/roberto-lima',
      website: 'https://rededevarejo.com',
      location: 'Porto Alegre, RS',
      size: 'large',
      budget: 'medium',
      timeline: '1-3 months',
    }
  ];

  let createdCount = 0;
  let errorCount = 0;

  for (const contactData of rawContacts) {
    try {
      console.log(`🔄 Processando contato: ${contactData.name}`);

      const contact = await prisma.rawContact.upsert({
        where: { 
          id: uuidv4() // Como não temos um campo único, usamos ID gerado
        },
        update: {},
        create: {
          name: contactData.name,
          email: contactData.email,
          phone: contactData.phone,
          company: contactData.company,
          position: contactData.position,
          industry: contactData.industry,
          source: contactData.source,
          status: contactData.status,
          notes: contactData.notes,
          // Remover tags por enquanto - será implementado com relacionamento many-to-many
          score: contactData.score,
          linkedinUrl: contactData.linkedinUrl,
          website: contactData.website,
          location: contactData.location,
          size: contactData.size,
          budget: contactData.budget,
          timeline: contactData.timeline,
          workspaceId: workspaceId,
        },
      });

      console.log(`✅ Contato criado: ${contact.name} (${contact.status})`);
      createdCount++;

    } catch (error) {
      console.error(`❌ Erro ao processar ${contactData.name}:`, error);
      errorCount++;
    }
  }

  console.log('\n📊 Resumo do seed:');
  console.log(`✅ Contatos criados: ${createdCount}`);
  console.log(`❌ Erros: ${errorCount}`);
  console.log(`📁 Total processado: ${rawContacts.length}`);
}


