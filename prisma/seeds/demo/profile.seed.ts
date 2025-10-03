import { PrismaClient } from '@prisma/client';

export async function seedProfile(prisma: PrismaClient) {
  const profile = await prisma.profile.upsert({
    where: { id: 'seed-profile-1' },
    update: {},
    create: {
      id: 'seed-profile-1',
      email: 'exemplo@teste.com',
      name: 'Usuário de Exemplo',
      username: 'usuario-exemplo',
      role: 'viewer',
      bio: 'Perfil criado durante o seed',
      settings: {
        theme: 'light',
        notifications: true,
        language: 'pt-BR',
      },
    },
  });
  console.log('✅ Perfil criado:', profile.name);
  return profile;
}