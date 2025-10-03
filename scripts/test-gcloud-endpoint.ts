import axios from 'axios';

const BASE_URL = process.env.BACKEND_URL || 'http://localhost:3000';
const API_KEY = process.env.API_KEY || 'your-api-key-here';

async function testGCloudEndpoint() {
  console.log('🧪 Testando endpoint do Google Cloud Scheduler...');
  console.log(`📍 URL: ${BASE_URL}/api/tasks/gcloud/execute`);
  console.log(`🔑 API Key: ${API_KEY.substring(0, 10)}...`);

  try {
    // Teste 1: Health check
    console.log('\n1️⃣ Testando health check...');
    const healthResponse = await axios.post(`${BASE_URL}/api/tasks/gcloud/health`, {}, {
      headers: {
        'X-API-KEY': API_KEY,
        'Content-Type': 'application/json',
      },
    });

    console.log('✅ Health check:', healthResponse.data);

    // Teste 2: Execução de task (com dados de teste)
    console.log('\n2️⃣ Testando execução de task...');
    const taskData = {
      taskId: 'test-task-123',
      workspaceId: 'workspace-456',
      executionType: 'scheduled',
    };

    console.log('📋 Dados da task:', taskData);

    const executeResponse = await axios.post(`${BASE_URL}/api/tasks/gcloud/execute`, taskData, {
      headers: {
        'X-API-KEY': API_KEY,
        'Content-Type': 'application/json',
      },
    });

    console.log('✅ Execução da task:', executeResponse.data);

  } catch (error) {
    console.error('❌ Erro no teste:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      url: error.config?.url,
    });
  }
}

// Executar teste
testGCloudEndpoint().catch(console.error);
