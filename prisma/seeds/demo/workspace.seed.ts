import { PrismaClient } from '@prisma/client';



export async function seedWorkspace(prisma: PrismaClient, profileId: string) {
    console.log('🌱 [Workspace Seed] Iniciando execução do seed de workspaces...\n');

    try {
        // Criar workspace principal
        const workspace = await prisma.workspace.upsert({
            where: { slug: 'workspace-principal' },
            update: {},
            create: {

                name: 'Workspace Principal',
                description: 'Workspace principal da empresa',
                slug: 'workspace-principal',
                is_default: true,
                settings: { theme: 'dark', features: ['ai', 'automation'] },
                createdById: profileId,
            },
        });
        
        console.log(`✅ Workspace criado: ${workspace.name}`);
        
        // Definir como workspace selecionado para o perfil
        await prisma.profile.update({
            where: { id: profileId },
            data: { workspaceSelectedId: workspace.id }
        });
        
        console.log('✅ Workspace selecionado definido para o perfil');
        
        return workspace;
    } catch (error) {
        console.error('❌ [Workspace Seed] Erro durante o seed:', error);
        throw error;
    }
} 