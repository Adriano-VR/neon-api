import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ProviderService } from './provider.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { Provider } from '@prisma/client';

describe('ProviderService', () => {
  let service: ProviderService;
  let mockProviderRepository: jest.Mocked<GenericRepositoryMethod<Provider>>;
  let mockQueryParserService: jest.Mocked<QueryParserService>;
  let mockPrismaService: jest.Mocked<PrismaService>;

  const mockProvider: Provider = {
    id: '1',
    name: 'Test Provider',
    slug: 'test-provider',
    description: 'Test Description',
    icon: 'test-icon',
    color: '#000000',
    settings: { instances: [] },
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const mockProviderRepositoryMethods = {
      findWithQuery: jest.fn(),
      count: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockQueryParserServiceMethods = {
      parseQuery: jest.fn(),
    };

    const mockPrismaServiceMethods = {
      provider: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProviderService,
        {
          provide: GenericRepositoryMethod<Provider>,
          useValue: mockProviderRepositoryMethods,
        },
        {
          provide: QueryParserService,
          useValue: mockQueryParserServiceMethods,
        },
        {
          provide: PrismaService,
          useValue: mockPrismaServiceMethods,
        },
      ],
    }).compile();

    service = module.get<ProviderService>(ProviderService);
    mockProviderRepository = module.get(GenericRepositoryMethod<Provider>);
    mockQueryParserService = module.get(QueryParserService);
    mockPrismaService = module.get(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should find one provider by id', async () => {
    const providerId = '1';
    mockProviderRepository.findById.mockResolvedValue(mockProvider);

    const result = await service.findOne(providerId);

    expect(mockProviderRepository.findById).toHaveBeenCalledWith(providerId);
    expect(result).toEqual(mockProvider);
  });

  it('should create a new provider', async () => {
    const createProviderDto = {
      name: 'New Provider',
      slug: 'new-provider',
      description: 'New Description',
      icon: 'new-icon',
      color: '#ffffff',
      settings: { instances: [] },
    };

    mockProviderRepository.create.mockResolvedValue(mockProvider);

    const result = await service.create(createProviderDto);

    expect(mockProviderRepository.create).toHaveBeenCalledWith(
      createProviderDto,
    );
    expect(result).toEqual(mockProvider);
  });
});
