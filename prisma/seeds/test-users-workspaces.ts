#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testUsersWithWorkspaces() {
  console.log('🧪 Testando seed de usuários com workspaces...\n');

  try {
    // 1. Verificar usuários criados
    console.log('👥 Verificando usuários...');
    const profiles = await prisma.profile.findMany({
      where: {
        email: {
          in: [
            'joao@supersquad.com',
            'maria@supersquad.com',
            'pedro@supersquad.com',
            'ana@supersquad.com',
            'carlos@supersquad.com'
          ]
        }
      },
      include: {
        workspaceSelected: true
      }
    });

    console.log(`✅ ${profiles.length} usuários encontrados:`);
    profiles.forEach(profile => {
      console.log(`   👤 ${profile.name} (${profile.email}) - Workspace: ${profile.workspaceSelected?.name || 'Nenhum'}`);
    });

    // 2. Verificar workspaces criados
    console.log('\n🏢 Verificando workspaces...');
    const workspaces = await prisma.workspace.findMany({
      where: {
        slug: {
          in: [
            'workspace-joao',
            'workspace-maria',
            'workspace-pedro',
            'workspace-ana',
            'workspace-carlos'
          ]
        }
      },
      include: {
        members: {
          include: {
            profile: true
          }
        },
        agents: true,
        _count: {
          select: {
            members: true,
            agents: true
          }
        }
      }
    });

    console.log(`✅ ${workspaces.length} workspaces encontrados:`);
    workspaces.forEach(workspace => {
      console.log(`   🏢 ${workspace.name} (${workspace.slug})`);
      console.log(`      👥 ${workspace._count.members} membros`);
      console.log(`      🤖 ${workspace._count.agents} agentes`);
      console.log(`      👑 Admin: ${workspace.members.find(m => m.role === 'admin')?.profile.name || 'N/A'}`);
    });

    // 3. Verificar agentes criados
    console.log('\n🤖 Verificando agentes...');
    const agents = await prisma.agent.findMany({
      where: {
        workspace: {
          slug: {
            in: [
              'workspace-joao',
              'workspace-maria',
              'workspace-pedro',
              'workspace-ana',
              'workspace-carlos'
            ]
          }
        }
      },
      include: {
        workspace: true
      }
    });

    console.log(`✅ ${agents.length} agentes encontrados:`);
    agents.forEach(agent => {
      console.log(`   🤖 ${agent.name} - Workspace: ${agent.workspace.name}`);
    });

    // 4. Verificar vínculos de workspace
    console.log('\n🔗 Verificando vínculos de workspace...');
    const memberships = await prisma.workspaceMember.findMany({
      where: {
        workspace: {
          slug: {
            in: [
              'workspace-joao',
              'workspace-maria',
              'workspace-pedro',
              'workspace-ana',
              'workspace-carlos'
            ]
          }
        }
      },
      include: {
        profile: true,
        workspace: true
      }
    });

    console.log(`✅ ${memberships.length} vínculos encontrados:`);
    memberships.forEach(membership => {
      console.log(`   🔗 ${membership.profile.name} -> ${membership.workspace.name} (${membership.role})`);
    });

    // 5. Resumo final
    console.log('\n📊 Resumo do Teste:');
    console.log(`   ✅ ${profiles.length}/5 usuários criados`);
    console.log(`   ✅ ${workspaces.length}/5 workspaces criados`);
    console.log(`   ✅ ${agents.length}/5 agentes criados`);
    console.log(`   ✅ ${memberships.length}/5 vínculos criados`);

    // 6. Verificar se todos os usuários têm workspace selecionado
    const usersWithWorkspace = profiles.filter(p => p.workspaceSelectedId);
    console.log(`   ✅ ${usersWithWorkspace.length}/5 usuários com workspace selecionado`);

    if (profiles.length === 5 && workspaces.length === 5 && agents.length === 5 && memberships.length === 5 && usersWithWorkspace.length === 5) {
      console.log('\n🎉 Teste PASSOU! Todos os dados foram criados corretamente.');
    } else {
      console.log('\n⚠️ Teste PARCIAL. Alguns dados podem estar faltando.');
    }

  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  testUsersWithWorkspaces();
}

export default testUsersWithWorkspaces;
