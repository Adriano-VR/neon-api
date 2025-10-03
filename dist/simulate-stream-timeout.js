#!/usr/bin/env ts-node
"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const axios_1 = require("axios");
const BACKEND_URL = 'http://localhost:8080';
function createTimeoutTestTask() {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        console.log('🧪 Criando task de teste para simular timeout...');
        const taskData = {
            name: 'Teste Timeout Stream',
            description: 'Task para testar timeout de stream',
            instructions: 'Esta task deve falhar por timeout de stream',
            status: 'ACTIVE',
            agentId: 'non-existent-agent',
            threadType: 'SINGLE',
            frequency: null
        };
        try {
            const response = yield axios_1.default.post(`${BACKEND_URL}/tasks`, taskData, {
                headers: {
                    'Authorization': 'Bearer YOUR_JWT_TOKEN',
                    'Content-Type': 'application/json'
                }
            });
            const task = response.data;
            console.log('✅ Task criada:', task.id);
            return task.id;
        }
        catch (error) {
            console.error('❌ Erro ao criar task:', ((_a = error.response) === null || _a === void 0 ? void 0 : _a.data) || error.message);
            throw error;
        }
    });
}
function executeTaskAndMonitor(taskId) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a, _b;
        console.log('🚀 Executando task e monitorando timeout...');
        try {
            const executeResponse = yield axios_1.default.post(`${BACKEND_URL}/tasks/${taskId}/execute`, {}, {
                headers: {
                    'Authorization': 'Bearer YOUR_JWT_TOKEN',
                }
            });
            console.log('✅ Task agendada:', executeResponse.data);
            const maxAttempts = 30;
            let attempts = 0;
            while (attempts < maxAttempts) {
                yield new Promise(resolve => setTimeout(resolve, 10000));
                attempts++;
                try {
                    const queueResponse = yield axios_1.default.get(`${BACKEND_URL}/tasks/queue/status`);
                    const queueStatus = queueResponse.data;
                    console.log(`⏱️ Tentativa ${attempts}/${maxAttempts}:`);
                    console.log('  - Execuções rodando:', ((_a = queueStatus.runningExecutions) === null || _a === void 0 ? void 0 : _a.length) || 0);
                    const runningExecutions = queueStatus.runningExecutions || [];
                    runningExecutions.forEach((exec) => {
                        const runningTime = Date.now() - new Date(exec.startedAt).getTime();
                        console.log(`  - Execução ${exec.id}: rodando há ${Math.round(runningTime / 1000)}s`);
                    });
                    if (runningExecutions.length === 0) {
                        console.log('✅ Não há execuções rodando - task pode ter falhado ou completado');
                        break;
                    }
                }
                catch (error) {
                    console.log('⚠️ Erro ao verificar status:', error.message);
                }
            }
        }
        catch (error) {
            console.error('❌ Erro durante execução:', ((_b = error.response) === null || _b === void 0 ? void 0 : _b.data) || error.message);
        }
    });
}
function checkTaskExecutions(taskId) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        console.log('📋 Verificando execuções da task...');
        try {
            const response = yield axios_1.default.get(`${BACKEND_URL}/tasks/${taskId}`, {
                headers: {
                    'Authorization': 'Bearer YOUR_JWT_TOKEN',
                }
            });
            const task = response.data;
            const executions = task.executions || [];
            console.log(`📊 Task "${task.name}" - ${executions.length} execuções:`);
            executions.forEach((exec, index) => {
                var _a;
                const status = exec.status;
                const duration = exec.endedAt
                    ? Math.round((new Date(exec.endedAt).getTime() - new Date(exec.startedAt).getTime()) / 1000)
                    : 'Em execução';
                console.log(`  ${index + 1}. Status: ${status}, Duração: ${duration}s`);
                if (exec.error) {
                    console.log(`     Erro: ${exec.error}`);
                }
                if (exec.status === 'FAILED' && ((_a = exec.error) === null || _a === void 0 ? void 0 : _a.includes('timeout'))) {
                    console.log('🎯 ✅ Timeout detectado com sucesso!');
                }
            });
        }
        catch (error) {
            console.error('❌ Erro ao verificar execuções:', ((_a = error.response) === null || _a === void 0 ? void 0 : _a.data) || error.message);
        }
    });
}
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('🧪 Iniciando simulação de timeout de stream...\n');
        try {
            const taskId = yield createTimeoutTestTask();
            yield executeTaskAndMonitor(taskId);
            yield checkTaskExecutions(taskId);
            console.log('\n✅ Simulação concluída!');
            console.log('💡 Verifique os logs do backend para detalhes do timeout.');
        }
        catch (error) {
            console.error('❌ Erro durante simulação:', error.message);
            process.exit(1);
        }
    });
}
main().catch(error => {
    console.error('❌ Erro fatal:', error);
    process.exit(1);
});
//# sourceMappingURL=simulate-stream-timeout.js.map