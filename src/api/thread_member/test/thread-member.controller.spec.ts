import { Test, TestingModule } from '@nestjs/testing';
import { ThreadMemberController } from '../thread-member.controller';
import { ThreadMemberService } from '../thread-member.service';

describe('ThreadMemberController', () => {
  let controller: ThreadMemberController;

  const service = {
    create: jest.fn(),
    findAll: jest.fn(),
    count: jest.fn(),
    findOne: jest.fn(),
    findByThread: jest.fn(),
    findByEntity: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    hardDelete: jest.fn(),
  } as const;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ThreadMemberController],
      providers: [{ provide: ThreadMemberService, useValue: service }],
    }).compile();

    controller = module.get(ThreadMemberController);
  });

  afterEach(() => jest.clearAllMocks());

  it('deve delegar create para o service', async () => {
    const dto: any = {
      entity: 'USER',
      entityId: 'user-123',
      threadId: 'thread-123',
      status: 'ACTIVE',
    };
    const req = { user: { sub: 'current-user-id' } };
    (service.create as any).mockResolvedValue({ id: '1', ...dto });

    const result = await controller.create(dto, req);

    expect(service.create).toHaveBeenCalledWith(dto, 'current-user-id');
    expect(result).toMatchObject({ id: '1' });
  });

  it('deve delegar findAll para o service', async () => {
    (service.findAll as any).mockResolvedValue([{ id: '1' }]);
    const result = await controller.findAll({} as any);
    expect(service.findAll).toHaveBeenCalled();
    expect(result).toEqual([{ id: '1' }]);
  });

  it('deve delegar count para o service e retornar objeto com count', async () => {
    (service.count as any).mockResolvedValue(5);
    const result = await controller.count({} as any);
    expect(result).toEqual({ count: 5 });
  });

  it('deve delegar findByThread para o service', async () => {
    (service.findByThread as any).mockResolvedValue([{ id: '1' }]);
    const result = await controller.findByThread({
      threadId: 'thread-123',
    } as any);
    expect(service.findByThread).toHaveBeenCalledWith('thread-123');
    expect(result).toEqual([{ id: '1' }]);
  });

  it('deve delegar findByEntity para o service', async () => {
    (service.findByEntity as any).mockResolvedValue([{ id: '1' }]);
    const result = await controller.findByEntity({
      entity: 'USER',
      entityId: 'user-123',
    } as any);
    expect(service.findByEntity).toHaveBeenCalledWith('USER', 'user-123');
    expect(result).toEqual([{ id: '1' }]);
  });

  it('deve delegar findOne para o service', async () => {
    (service.findOne as any).mockResolvedValue({ id: '1' });
    const result = await controller.findOne({ id: '1' } as any);
    expect(service.findOne).toHaveBeenCalledWith('1');
    expect(result).toEqual({ id: '1' });
  });

  it('deve delegar update para o service', async () => {
    (service.update as any).mockResolvedValue({ id: '1' });
    const result = await controller.update(
      { id: '1' } as any,
      { status: 'INACTIVE' } as any,
    );
    expect(service.update).toHaveBeenCalledWith('1', { status: 'INACTIVE' });
    expect(result).toEqual({ id: '1' });
  });

  it('deve delegar remove para o service e retornar mensagem', async () => {
    (service.remove as any).mockResolvedValue({ id: '1' });
    const result = await controller.remove({ id: '1' } as any);
    expect(service.remove).toHaveBeenCalledWith('1');
    expect(result).toEqual({ message: 'Thread member removido com sucesso' });
  });

  it('deve delegar hardDelete para o service e retornar mensagem', async () => {
    (service.hardDelete as any).mockResolvedValue({ id: '1' });
    const result = await controller.hardDelete({ id: '1' } as any);
    expect(service.hardDelete).toHaveBeenCalledWith('1');
    expect(result).toEqual({
      message: 'Thread member removido permanentemente',
    });
  });
});
