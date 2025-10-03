import { Role } from '@prisma/client';
import { prisma } from './setup-credential';

describe('Profile Credential Tests', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Limpar banco de dados antes de cada teste
    const tablenames = await prisma.$queryRaw<Array<{ tablename: string }>>`
      SELECT tablename FROM pg_tables WHERE schemaname = 'public';
    `;

    for (const { tablename } of tablenames) {
      if (tablename !== '_prisma_migrations') {
        await prisma.$executeRawUnsafe(
          `TRUNCATE TABLE "${tablename}" CASCADE;`,
        );
      }
    }
  });

  it('deve criar um profile e salvar no banco de dados', async () => {
    // Dados do profile para teste
    const profileData = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      email: 'test@example.com',
      username: 'testuser',
      name: 'Test User',
      role: Role.ADMIN,
      completedOnboarding: false,
      emailConfirmed: false,
    };

    // Criar profile diretamente no banco
    const createdProfile = await prisma.profile.create({
      data: profileData,
    });

    // Verificar se o profile foi criado
    expect(createdProfile).toBeDefined();
    expect(createdProfile.id).toBe(profileData.id);
    expect(createdProfile.email).toBe(profileData.email);
    expect(createdProfile.username).toBe(profileData.username);
    expect(createdProfile.name).toBe(profileData.name);
    expect(createdProfile.role).toBe(profileData.role);
    expect(createdProfile.completedOnboarding).toBe(
      profileData.completedOnboarding,
    );
    expect(createdProfile.emailConfirmed).toBe(profileData.emailConfirmed);

    // Verificar se o profile foi realmente salvo no banco
    const savedProfile = await prisma.profile.findUnique({
      where: { id: createdProfile.id },
    });

    expect(savedProfile).toBeDefined();
    expect(savedProfile?.id).toBe(profileData.id);
    expect(savedProfile?.email).toBe(profileData.email);
    expect(savedProfile?.username).toBe(profileData.username);
    expect(savedProfile?.name).toBe(profileData.name);
    expect(savedProfile?.role).toBe(profileData.role);
    expect(savedProfile?.completedOnboarding).toBe(
      profileData.completedOnboarding,
    );
    expect(savedProfile?.emailConfirmed).toBe(profileData.emailConfirmed);
    expect(savedProfile?.createdAt).toBeDefined();
    expect(savedProfile?.updatedAt).toBeDefined();
  });
});
