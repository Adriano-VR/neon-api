// Configuração de ambiente para testes
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key-for-testing-only';
process.env.DATABASE_URL =
  'postgresql://postgres:postgres@localhost:5433/supersquad_test';
process.env.TEST_DATABASE_URL =
  'postgresql://postgres:postgres@localhost:5433/supersquad_test';

// Mock das credenciais do Digital Ocean Spaces para testes
process.env.DO_SPACES_ACCESS_KEY_ID = 'test-access-key';
process.env.DO_SPACES_SECRET_ACCESS_KEY = 'test-secret-key';
process.env.DO_SPACES_REGION = 'nyc3';
process.env.DO_SPACES_ENDPOINT = 'https://nyc3.digitaloceanspaces.com';
process.env.DO_SPACES_BUCKET_NAME = 'test-bucket';
