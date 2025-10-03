import { PrismaClient } from '@prisma/client';

export async function seedOrganization(prisma: PrismaClient, profileId: string) {
  const organization = await prisma.organization.upsert({
    where: { id: 'seed-org-1' },
    update: {},
    create: {
      id: 'seed-org-1',
      name: 'Organização de Exemplo',
      slug: 'org-exemplo',
      inviteCode: 'ORG123',
      createdById: profileId,
      isActive: true,
    },
  });
  console.log('✅ Organização criada:', organization.name);
  return organization;
}