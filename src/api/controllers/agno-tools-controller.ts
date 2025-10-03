import { Request, Response } from 'express';

export const agnoToolsController = {
  async getAvailableTools(req: Request, res: Response) {
    try {
      console.log('🟢 Buscando tools disponíveis do Agno...');

      // Lista de tools disponíveis do Agno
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

      console.log(
        '✅ Tools do Agno carregadas com sucesso:',
        availableTools.length,
      );
      res.json(availableTools);
    } catch (error) {
      console.error('🔴 Erro ao buscar tools do Agno:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  },

  async validateCustomTool(req: Request, res: Response) {
    try {
      console.log('🟢 Validando tool customizada...');
      const { code } = req.body;

      // Validação básica do código Python
      const validation: {
        isValid: boolean;
        errors: string[];
        warnings: string[];
      } = {
        isValid: true,
        errors: [],
        warnings: [],
      };

      // Verificar se contém @tool decorator
      if (!code.includes('@tool')) {
        validation.isValid = false;
        validation.errors.push('Código deve conter o decorator @tool');
      }

      // Verificar se contém função
      if (!code.includes('def ')) {
        validation.isValid = false;
        validation.errors.push('Código deve conter uma função');
      }

      // Verificar se contém docstring
      if (!code.includes('"""') && !code.includes("'''")) {
        validation.warnings.push('Recomendado adicionar docstring à função');
      }

      // Verificar se contém type hints
      if (
        !code.includes(': str') &&
        !code.includes(': int') &&
        !code.includes(': bool')
      ) {
        validation.warnings.push('Recomendado usar type hints nos parâmetros');
      }

      console.log('✅ Validação concluída:', validation);
      res.json(validation);
    } catch (error) {
      console.error('🔴 Erro ao validar tool customizada:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  },
};
