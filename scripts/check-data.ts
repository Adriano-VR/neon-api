#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkData() {
  console.log('🔍 Verificando dados no banco...');

  try {
    // Verificar agentes
    const agents = await prisma.agent.findMany({
      include: {
        workspace: true
      }
    });

    console.log('\n🤖 Agentes encontrados:', agents.length);
    agents.forEach((agent, index) => {
      console.log(`${index + 1}. ${agent.name}`);
      console.log(`   ID: ${agent.id}`);
      console.log(`   Status: ${agent.status}`);
      console.log(`   Workspace: ${agent.workspace?.name} (${agent.workspaceId})`);
      console.log(`   DeletedAt: ${agent.deletedAt}`);
      console.log('');
    });

    // Verificar squads
    const squads = await prisma.squad.findMany({
      include: {
        workspace: true
      }
    });

    console.log('\n👥 Squads encontrados:', squads.length);
    squads.forEach((squad, index) => {
      console.log(`${index + 1}. ${squad.name}`);
      console.log(`   ID: ${squad.id}`);
      console.log(`   Status: ${squad.status}`);
      console.log(`   Workspace: ${squad.workspace?.name} (${squad.workspaceId})`);
      console.log(`   DeletedAt: ${squad.deletedAt}`);
      console.log('');
    });

    // Verificar workspaces
    const workspaces = await prisma.workspace.findMany({
      include: {
        members: {
          include: {
            profile: true
          }
        }
      }
    });

    console.log('\n🏢 Workspaces encontrados:', workspaces.length);
    workspaces.forEach((workspace, index) => {
      console.log(`${index + 1}. ${workspace.name}`);
      console.log(`   ID: ${workspace.id}`);
      console.log(`   Members: ${workspace.members.length}`);
      workspace.members.forEach(member => {
        console.log(`     - ${member.profile.email} (${member.role})`);
      });
      console.log('');
    });

  } catch (error) {
    console.error('❌ Erro ao verificar dados:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o script
checkData()
  .catch((error) => {
    console.error('❌ Erro crítico:', error);
    process.exit(1);
  });
