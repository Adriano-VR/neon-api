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
exports.agnoToolsController = void 0;
exports.agnoToolsController = {
    getAvailableTools(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🟢 Buscando tools disponíveis do Agno...');
                const availableTools = [
                    {
                        id: 'google_search',
                        name: 'Google Search',
                        description: 'Pesquisar na web usando Google',
                        category: 'web',
                        parameters: {
                            query: { type: 'string', required: true },
                        },
                    },
                    {
                        id: 'file_operations',
                        name: 'File Operations',
                        description: 'Operações com arquivos',
                        category: 'filesystem',
                        parameters: {
                            action: { type: 'string', required: true },
                            path: { type: 'string', required: true },
                        },
                    },
                    {
                        id: 'web_scraping',
                        name: 'Web Scraping',
                        description: 'Extrair dados de páginas web',
                        category: 'web',
                        parameters: {
                            url: { type: 'string', required: true },
                            selector: { type: 'string', required: false },
                        },
                    },
                    {
                        id: 'email_sender',
                        name: 'Email Sender',
                        description: 'Enviar emails',
                        category: 'communication',
                        parameters: {
                            to: { type: 'string', required: true },
                            subject: { type: 'string', required: true },
                            body: { type: 'string', required: true },
                        },
                    },
                    {
                        id: 'database_query',
                        name: 'Database Query',
                        description: 'Executar consultas em banco de dados',
                        category: 'database',
                        parameters: {
                            query: { type: 'string', required: true },
                            database: { type: 'string', required: true },
                        },
                    },
                ];
                console.log('✅ Tools do Agno carregadas com sucesso:', availableTools.length);
                res.json(availableTools);
            }
            catch (error) {
                console.error('🔴 Erro ao buscar tools do Agno:', error);
                res.status(500).json({ error: 'Erro interno do servidor' });
            }
        });
    },
    validateCustomTool(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('🟢 Validando tool customizada...');
                const { code } = req.body;
                const validation = {
                    isValid: true,
                    errors: [],
                    warnings: [],
                };
                if (!code.includes('@tool')) {
                    validation.isValid = false;
                    validation.errors.push('Código deve conter o decorator @tool');
                }
                if (!code.includes('def ')) {
                    validation.isValid = false;
                    validation.errors.push('Código deve conter uma função');
                }
                if (!code.includes('"""') && !code.includes("'''")) {
                    validation.warnings.push('Recomendado adicionar docstring à função');
                }
                if (!code.includes(': str') &&
                    !code.includes(': int') &&
                    !code.includes(': bool')) {
                    validation.warnings.push('Recomendado usar type hints nos parâmetros');
                }
                console.log('✅ Validação concluída:', validation);
                res.json(validation);
            }
            catch (error) {
                console.error('🔴 Erro ao validar tool customizada:', error);
                res.status(500).json({ error: 'Erro interno do servidor' });
            }
        });
    },
};
//# sourceMappingURL=agno-tools-controller.js.map