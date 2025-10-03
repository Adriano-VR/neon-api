import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Provider (e2e)', () => {
  let app: INestApplication;
  let prismaService: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    prismaService = moduleFixture.get<PrismaService>(PrismaService);
    await app.init();
  });

  beforeEach(async () => {
    // Limpar banco de dados antes de cada teste
    await prismaService.provider.deleteMany();
  });

  afterAll(async () => {
    await prismaService.provider.deleteMany();
    await app.close();
  });

  describe('/providers (GET)', () => {
    it('should return empty array when no providers exist', () => {
      return request(app.getHttpServer())
        .get('/providers')
        .expect(200)
        .expect([]);
    });

    it('should return all providers', async () => {
      const provider = await prismaService.provider.create({
        data: {
          name: 'Test Provider',
          slug: 'test-provider',
          description: 'Test Description',
          icon: 'test-icon',
          color: '#000000',
          settings: { instances: [] },
        },
      });

      return request(app.getHttpServer())
        .get('/providers')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveLength(1);
          expect(res.body[0].id).toBe(provider.id);
          expect(res.body[0].name).toBe(provider.name);
        });
    });
  });

  describe('/providers/count (GET)', () => {
    it('should return count of providers', async () => {
      await prismaService.provider.create({
        data: {
          name: 'Test Provider 1',
          slug: 'test-provider-1',
          description: 'Test Description 1',
          icon: 'test-icon-1',
          color: '#000000',
          settings: { instances: [] },
        },
      });

      await prismaService.provider.create({
        data: {
          name: 'Test Provider 2',
          slug: 'test-provider-2',
          description: 'Test Description 2',
          icon: 'test-icon-2',
          color: '#ffffff',
          settings: { instances: [] },
        },
      });

      return request(app.getHttpServer())
        .get('/providers/count')
        .expect(200)
        .expect((res) => {
          expect(res.body.count).toBe(2);
        });
    });
  });

  describe('/providers/:id (GET)', () => {
    it('should return a provider by id', async () => {
      const provider = await prismaService.provider.create({
        data: {
          name: 'Test Provider',
          slug: 'test-provider',
          description: 'Test Description',
          icon: 'test-icon',
          color: '#000000',
          settings: { instances: [] },
        },
      });

      return request(app.getHttpServer())
        .get(`/providers/${provider.id}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(provider.id);
          expect(res.body.name).toBe(provider.name);
        });
    });

    it('should return 404 when provider not found', () => {
      return request(app.getHttpServer())
        .get('/providers/non-existent-id')
        .expect(404);
    });
  });

  describe('/providers (POST)', () => {
    it('should create a new provider', () => {
      const createProviderDto = {
        name: 'New Provider',
        slug: 'new-provider',
        description: 'New Description',
        icon: 'new-icon',
        color: '#ffffff',
        settings: { instances: [] },
      };

      return request(app.getHttpServer())
        .post('/providers')
        .send(createProviderDto)
        .expect(201)
        .expect((res) => {
          expect(res.body.name).toBe(createProviderDto.name);
          expect(res.body.slug).toBe(createProviderDto.slug);
          expect(res.body.description).toBe(createProviderDto.description);
          expect(res.body.icon).toBe(createProviderDto.icon);
          expect(res.body.color).toBe(createProviderDto.color);
          expect(res.body.settings).toEqual(createProviderDto.settings);
          expect(res.body.id).toBeDefined();
          expect(res.body.createdAt).toBeDefined();
          expect(res.body.updatedAt).toBeDefined();
        });
    });

    it('should return 400 when required fields are missing', () => {
      const invalidProviderDto = {
        description: 'Missing required fields',
      };

      return request(app.getHttpServer())
        .post('/providers')
        .send(invalidProviderDto)
        .expect(400);
    });
  });

  describe('/providers/:id (PUT)', () => {
    it('should update a provider', async () => {
      const provider = await prismaService.provider.create({
        data: {
          name: 'Original Provider',
          slug: 'original-provider',
          description: 'Original Description',
          icon: 'original-icon',
          color: '#000000',
          settings: { instances: [] },
        },
      });

      const updateProviderDto = {
        name: 'Updated Provider',
        description: 'Updated Description',
      };

      return request(app.getHttpServer())
        .put(`/providers/${provider.id}`)
        .send(updateProviderDto)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(provider.id);
          expect(res.body.name).toBe(updateProviderDto.name);
          expect(res.body.description).toBe(updateProviderDto.description);
          expect(res.body.slug).toBe(provider.slug); // Não deve ter mudado
          expect(res.body.icon).toBe(provider.icon); // Não deve ter mudado
          expect(res.body.color).toBe(provider.color); // Não deve ter mudado
        });
    });

    it('should return 404 when updating non-existent provider', () => {
      const updateProviderDto = {
        name: 'Updated Provider',
      };

      return request(app.getHttpServer())
        .put('/providers/non-existent-id')
        .send(updateProviderDto)
        .expect(404);
    });
  });

  describe('/providers/:id (DELETE)', () => {
    it('should delete a provider', async () => {
      const provider = await prismaService.provider.create({
        data: {
          name: 'Provider to Delete',
          slug: 'provider-to-delete',
          description: 'Will be deleted',
          icon: 'delete-icon',
          color: '#ff0000',
          settings: { instances: [] },
        },
      });

      return request(app.getHttpServer())
        .delete(`/providers/${provider.id}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(provider.id);
          expect(res.body.name).toBe(provider.name);
        });
    });

    it('should return 404 when deleting non-existent provider', () => {
      return request(app.getHttpServer())
        .delete('/providers/non-existent-id')
        .expect(404);
    });
  });
});
