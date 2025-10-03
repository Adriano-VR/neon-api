import { Test, TestingModule } from '@nestjs/testing';
import { ProviderController } from './provider.controller';
import { ProviderService } from './provider.service';
import { Provider } from '@prisma/client';

describe('ProviderController', () => {
  let controller: ProviderController;
  let mockProviderService: jest.Mocked<ProviderService>;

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
    const mockProviderServiceMethods = {
      findAll: jest.fn(),
      count: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProviderController],
      providers: [
        {
          provide: ProviderService,
          useValue: mockProviderServiceMethods,
        },
      ],
    }).compile();

    controller = module.get<ProviderController>(ProviderController);
    mockProviderService = module.get(ProviderService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should find one provider by id', async () => {
    const providerId = '1';
    mockProviderService.findOne.mockResolvedValue(mockProvider);

    const result = await controller.findOne(providerId);

    expect(mockProviderService.findOne).toHaveBeenCalledWith(providerId);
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

    mockProviderService.create.mockResolvedValue(mockProvider);

    const result = await controller.create(createProviderDto);

    expect(mockProviderService.create).toHaveBeenCalledWith(createProviderDto);
    expect(result).toEqual(mockProvider);
  });
});
