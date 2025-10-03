#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testBasicSeed() {
  console.log('🧪 Testando seed básico - Workspaces e Profiles...\n');

  try {
    // 1. Verificar usuários criados
    console.log('👥 Verificando usuários autenticados...');
    const profiles = await prisma.profile.findMany({
      where: {
        email: {
          in: [
            'pedro@supersquad.com',
            'maria@supersquad.com',
            'joao@supersquad.com'
          ]
        }
      },
      include: {
        workspaceSelected: true,
        workspaceMemberships: {
          include: {
            workspace: true
          }
        }
      }
    });

    console.log(`✅ ${profiles.length} usuários encontrados:`);
    profiles.forEach(profile => {
      console.log(`   👤 ${profile.name} (${profile.email})`);
      console.log(`      🏢 Workspace selecionado: ${profile.workspaceSelected?.name || 'Nenhum'}`);
      console.log(`      🔗 Vínculos: ${profile.workspaceMemberships.length}`);
    });

    // 2. Verificar workspaces criados
    console.log('\n🏢 Verificando workspaces...');
    const workspaces = await prisma.workspace.findMany({
      where: {
        slug: {
          in: [
            'workspace-pedro-silva',
            'workspace-maria-santos',
            'workspace-joao-silva'
          ]
        }
      },
      include: {
        members: {
          include: {
            profile: true
          }
        },
        _count: {
          select: {
            members: true
          }
        }
      }
    });

    console.log(`✅ ${workspaces.length} workspaces encontrados:`);
    workspaces.forEach(workspace => {
      console.log(`   🏢 ${workspace.name} (${workspace.slug})`);
      console.log(`      👥 ${workspace._count.members} membros`);
      console.log(`      👑 Admin: ${workspace.members.find(m => m.role === 'admin')?.profile.name || 'N/A'}`);
      console.log(`      🎨 Tema: ${workspace.settings?.theme || 'padrão'}`);
    });

    // 3. Verificar vínculos de workspace
    console.log('\n🔗 Verificando vínculos de workspace...');
    const memberships = await prisma.workspaceMember.findMany({
      where: {
        profile: {
          email: {
            in: [
              'pedro@supersquad.com',
              'maria@supersquad.com',
              'joao@supersquad.com'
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

    // 4. Verificar se todos os usuários têm workspace selecionado
    console.log('\n🎯 Verificando workspace selecionado...');
    const usersWithWorkspace = profiles.filter(p => p.workspaceSelectedId);
    console.log(`✅ ${usersWithWorkspace.length}/${profiles.length} usuários com workspace selecionado`);

    // 5. Resumo final
    console.log('\n📊 Resumo do Teste:');
    console.log(`   ✅ ${profiles.length}/3 usuários criados`);
    console.log(`   ✅ ${workspaces.length}/3 workspaces criados`);
    console.log(`   ✅ ${memberships.length}/3 vínculos criados`);
    console.log(`   ✅ ${usersWithWorkspace.length}/3 usuários com workspace selecionado`);

    if (profiles.length === 3 && workspaces.length === 3 && memberships.length === 3 && usersWithWorkspace.length === 3) {
      console.log('\n🎉 Teste PASSOU! Todos os workspaces foram criados corretamente.');
      console.log('\n🔑 Credenciais para teste:');
      profiles.forEach(profile => {
        console.log(`   👤 ${profile.name}: ${profile.email} / 123456`);
      });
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
  testBasicSeed();
}

export default testBasicSeed;
