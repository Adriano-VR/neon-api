// Setup para testes unitários

// Importar configuração de ambiente para testes
import './setup-env';

// Mock global para console.log nos testes
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

// Configurações globais para testes unitários
beforeEach(() => {
  jest.clearAllMocks();
});
