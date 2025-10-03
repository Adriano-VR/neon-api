#!/usr/bin/env ts-node

import { PrismaClient } from '@prisma/client';
import { JwtService } from '@nestjs/jwt';

const prisma = new PrismaClient();

async function getToken() {
  console.log('🔐 Obtendo token de autenticação...');

  try {
    // Buscar o usuário Pedro
    const profile = await prisma.profile.findUnique({
      where: {
        email: 'pedro@supersquad.com'
      },
      include: {
        workspaceMemberships: {
          include: {
            workspace: true
          }
        }
      }
    });

    if (!profile) {
      console.log('❌ Usuário Pedro não encontrado');
      return;
    }

    console.log(`✅ Usuário encontrado: ${profile.name} (${profile.email})`);
    console.log(`📊 Workspaces: ${profile.workspaces.length}`);

    // Criar payload do JWT
    const payload = {
      sub: profile.id,
      email: profile.email,
      name: profile.name,
      workspaceId: profile.workspaces[0]?.workspaceId || null
    };

    // Gerar token (usando a mesma chave secreta do backend)
    const jwtService = new JwtService({
      secret: process.env.JWT_SECRET || 'your-secret-key'
    });

    const token = jwtService.sign(payload);
    
    console.log('\n🔑 Token gerado:');
    console.log(token);
    
    // Salvar token em arquivo
    const fs = require('fs');
    fs.writeFileSync('/tmp/supersquad_token', token);
    console.log('\n💾 Token salvo em /tmp/supersquad_token');

    // Testar o token com as APIs
    console.log('\n🧪 Testando APIs com o token...');
    
    const axios = require('axios');
    
    // Testar API de agentes
    try {
      const agentsResponse = await axios.get('http://localhost:3001/api/agents', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      console.log('✅ API de agentes funcionando:', agentsResponse.data.length, 'agentes');
    } catch (error) {
      console.log('❌ Erro na API de agentes:', error.response?.status, error.response?.data?.message);
    }

    // Testar API de squads
    try {
      const squadsResponse = await axios.get('http://localhost:3001/api/squads', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      console.log('✅ API de squads funcionando:', squadsResponse.data.length, 'squads');
    } catch (error) {
      console.log('❌ Erro na API de squads:', error.response?.status, error.response?.data?.message);
    }

  } catch (error) {
    console.error('❌ Erro ao obter token:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar o script
getToken()
  .catch((error) => {
    console.error('❌ Erro crítico:', error);
    process.exit(1);
  });
