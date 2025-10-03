import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkUsers() {
  try {
    console.log('🔍 Verificando usuários no banco de dados...\n');

    const users = await prisma.profile.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        completedOnboarding: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    console.log(`📊 Total de usuários encontrados: ${users.length}\n`);

    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name} (${user.email})`);
      console.log(`   ID: ${user.id}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Onboarding: ${user.completedOnboarding ? '✅' : '❌'}`);
      console.log(`   Criado em: ${user.createdAt.toLocaleString('pt-BR')}`);
      console.log('');
    });

    // Verificar especificamente o usuário Pedro
    const pedro = await prisma.profile.findFirst({
      where: {
        email: 'pedro@supersquad.com',
      },
    });

    if (pedro) {
      console.log('✅ Usuário Pedro encontrado!');
      console.log(`   ID: ${pedro.id}`);
      console.log(`   Nome: ${pedro.name}`);
      console.log(`   Email: ${pedro.email}`);
    } else {
      console.log('❌ Usuário Pedro NÃO encontrado!');
    }

  } catch (error) {
    console.error('❌ Erro ao verificar usuários:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUsers();
