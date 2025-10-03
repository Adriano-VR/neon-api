#!/usr/bin/env ts-node

import { Prisma, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const rawContacts: Prisma.RawContactCreateInput[] = [
  {
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '1234567890',
    niche: 'tecnologia',
    industry: 'Tecnologia da Informação',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Maria Silva',
    email: 'maria.silva@email.com',
    phone: '11987654321',
    niche: 'educacao',
    industry: 'Educação e Treinamento',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'João Santos',
    email: 'joao.santos@empresa.com.br',
    phone: '11999887766',
    niche: 'financas',
    industry: 'Serviços Financeiros',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Ana Costa',
    email: 'ana.costa@outlook.com',
    phone: '11988776655',
    niche: 'saude',
    industry: 'Saúde e Medicina',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Pedro Oliveira',
    email: 'pedro.oliveira@yahoo.com',
    phone: '11977665544',
    niche: 'moda',
    industry: 'Moda e Vestuário',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Carla Ferreira',
    email: 'carla.ferreira@hotmail.com',
    phone: '11966554433',
    niche: 'cosmeticos',
    industry: 'Cosméticos e Beleza',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Roberto Almeida',
    email: 'roberto.almeida@empresa.com',
    phone: '11955443322',
    niche: 'logistica',
    industry: 'Logística e Transporte',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Fernanda Lima',
    email: 'fernanda.lima@startup.com.br',
    phone: '11944332211',
    niche: 'cosmeticos',
    industry: 'Cosméticos e Beleza',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Lucas Rodrigues',
    email: 'lucas.rodrigues@tech.com',
    phone: '11933221100',
    niche: 'cosmeticos',
    industry: 'Cosméticos e Beleza',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Gabriela Martins',
    email: 'gabriela.martins@fashion.com.br',
    phone: '11922110099',
    niche: 'moda',
    industry: 'Moda e Vestuário',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Rafael Souza',
    email: 'rafael.souza@tech.com',
    phone: '11911009988',
    niche: 'tecnologia',
    industry: 'Tecnologia da Informação',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Juliana Pereira',
    email: 'juliana.pereira@beauty.com',
    phone: '11900998877',
    niche: 'cosmeticos',
    industry: 'Cosméticos e Beleza',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Diego Costa',
    email: 'diego.costa@logistics.com.br',
    phone: '11899887766',
    niche: 'logistica',
    industry: 'Logística e Transporte',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Camila Santos',
    email: 'camila.santos@fitness.com',
    phone: '11888776655',
    niche: 'fitness',
    industry: 'Fitness e Bem-estar',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Marcos Oliveira',
    email: 'marcos.oliveira@food.com.br',
    phone: '11877665544',
    niche: 'alimentacao',
    industry: 'Alimentação e Bebidas',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Patricia Lima',
    email: 'patricia.lima@fashion.com',
    phone: '11866554433',
    niche: 'moda',
    industry: 'Moda e Vestuário',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Thiago Alves',
    email: 'thiago.alves@tech.com.br',
    phone: '11855443322',
    niche: 'tecnologia',
    industry: 'Tecnologia da Informação',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Beatriz Ferreira',
    email: 'beatriz.ferreira@beauty.com.br',
    phone: '11844332211',
    niche: 'cosmeticos',
    industry: 'Cosméticos e Beleza',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'André Silva',
    email: 'andre.silva@education.com',
    phone: '11833221100',
    niche: 'educacao',
    industry: 'Educação e Treinamento',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Larissa Costa',
    email: 'larissa.costa@health.com.br',
    phone: '11822110099',
    niche: 'saude',
    industry: 'Saúde e Medicina',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Felipe Rodrigues',
    email: 'felipe.rodrigues@logistics.com',
    phone: '11811009988',
    niche: 'logistica',
    industry: 'Logística e Transporte',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Vanessa Almeida',
    email: 'vanessa.almeida@fitness.com.br',
    phone: '11800998877',
    niche: 'fitness',
    industry: 'Fitness e Bem-estar',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Bruno Santos',
    email: 'bruno.santos@food.com',
    phone: '11799887766',
    niche: 'alimentacao',
    industry: 'Alimentação e Bebidas',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Isabela Martins',
    email: 'isabela.martins@fashion.com.br',
    phone: '11788776655',
    niche: 'moda',
    industry: 'Moda e Vestuário',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Gustavo Lima',
    email: 'gustavo.lima@tech.com',
    phone: '11777665544',
    niche: 'tecnologia',
    industry: 'Tecnologia da Informação',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Natália Oliveira',
    email: 'natalia.oliveira@beauty.com',
    phone: '11766554433',
    niche: 'cosmeticos',
    industry: 'Cosméticos e Beleza',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Rodrigo Pereira',
    email: 'rodrigo.pereira@finance.com.br',
    phone: '11755443322',
    niche: 'financas',
    industry: 'Serviços Financeiros',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Amanda Costa',
    email: 'amanda.costa@education.com.br',
    phone: '11744332211',
    niche: 'educacao',
    industry: 'Educação e Treinamento',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Leandro Silva',
    email: 'leandro.silva@health.com',
    phone: '11733221100',
    niche: 'saude',
    industry: 'Saúde e Medicina',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Renata Alves',
    email: 'renata.alves@logistics.com.br',
    phone: '11722110099',
    niche: 'logistica',
    industry: 'Logística e Transporte',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Vinícius Ferreira',
    email: 'vinicius.ferreira@fitness.com',
    phone: '11711009988',
    niche: 'fitness',
    industry: 'Fitness e Bem-estar',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Tatiana Rodrigues',
    email: 'tatiana.rodrigues@food.com.br',
    phone: '11700998877',
    niche: 'alimentacao',
    industry: 'Alimentação e Bebidas',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Carlos Eduardo',
    email: 'carlos.eduardo@fashion.com',
    phone: '11699887766',
    niche: 'moda',
    industry: 'Moda e Vestuário',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Priscila Santos',
    email: 'priscila.santos@tech.com.br',
    phone: '11688776655',
    niche: 'tecnologia',
    industry: 'Tecnologia da Informação',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Henrique Lima',
    email: 'henrique.lima@beauty.com',
    phone: '11677665544',
    niche: 'cosmeticos',
    industry: 'Cosméticos e Beleza',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Daniela Almeida',
    email: 'daniela.almeida@finance.com',
    phone: '11666554433',
    niche: 'financas',
    industry: 'Serviços Financeiros',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Alexandre Costa',
    email: 'alexandre.costa@education.com.br',
    phone: '11655443322',
    niche: 'educacao',
    industry: 'Educação e Treinamento',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
  {
    name: 'Mariana Silva',
    email: 'mariana.silva@health.com.br',
    phone: '11644332211',
    niche: 'saude',
    industry: 'Saúde e Medicina',
    workspace: {
      connect: {
        id: '1',
      },
    },
  },
];

async function seedRawContacts() {
  const workspace = await prisma.workspace.findFirst({
    where: {
      slug: 'supersquad',
    },
  });

  if (!workspace) {
    throw new Error('Workspace not found');
  }

  for (const rawContact of rawContacts) {
    const res = await prisma.rawContact.create({
      data: {
        ...rawContact,
        workspace: {
          connect: {
            id: workspace.id,
          },
        },
      },
    });
    console.log(
      `Raw contact created: ${res.name} \nniche: ${res.niche} para o workspace: ${workspace.slug}(${workspace.id})`,
    );
  }
}

async function countContactsByNiche() {
  console.log('\n📊 CONTAGEM DE RAW CONTACTS POR NICHO:');
  console.log('=====================================');

  const nicheCounts: { [key: string]: number } = {};

  for (const contact of rawContacts) {
    const niche = contact.niche || 'sem_nicho';
    nicheCounts[niche] = (nicheCounts[niche] || 0) + 1;
  }

  // Ordenar por quantidade (decrescente)
  const sortedNiches = Object.entries(nicheCounts).sort(
    ([, a], [, b]) => b - a,
  );

  for (const [niche, count] of sortedNiches) {
    const nicheDisplay = niche === 'sem_nicho' ? 'Sem nicho definido' : niche;
    console.log(`• ${nicheDisplay}: ${count}  raw contacts`);
  }

  const total = rawContacts.length;
  console.log('=====================================');
  console.log(`📈 TOTAL: ${total}  raw contacts`);
}

async function main() {
  try {
    await seedRawContacts();
    await countContactsByNiche();
  } catch (error) {
    console.error('❌ Erro durante o seed de Raw Contacts:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  void main();
}

export { seedRawContacts };

