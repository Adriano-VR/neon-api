import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { PrismaService } from 'src/prisma/prisma.service';
import { QueryParserService } from 'src/query-parser/query-parser.service';
import { GenericRepositoryMethod } from '../../../repositories/generic-repositorie-methods';
import { ThreadMemberService } from '../thread-member.service';

describe('ThreadMemberService', () => {
  let service: ThreadMemberService;

  const repo = {
    create: jest.fn(),
    findWithQuery: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    hardDelete: jest.fn(),
    count: jest.fn(),
    exists: jest.fn(),
  } as const;

  const queryParser = {
    parseQuery: jest.fn((q) => ({ parsed: true, ...q })),
  } as const;

  const prisma = {
    thread: {
      findUnique: jest.fn(),
    },
    threadMember: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    profile: {
      findUnique: jest.fn(),
    },
    contact: {
      findUnique: jest.fn(),
    },
    agent: {
      findUnique: jest.fn(),
    },
    credential: {
      findUnique: jest.fn(),
    },
  } as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ThreadMemberService,
        { provide: GenericRepositoryMethod, useValue: repo },
        { provide: QueryParserService, useValue: queryParser },
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get(ThreadMemberService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('deve criar thread member quando thread existe e member não existe', async () => {
      const dto = {
        entity: 'USER' as any,
        entityId: 'user-123',
        threadId: 'thread-123',
        status: 'ACTIVE',
        metadata: {},
      };

      prisma.thread.findUnique.mockResolvedValue({ id: 'thread-123' });
      prisma.threadMember.findUnique.mockResolvedValue(null);
      prisma.profile.findUnique.mockResolvedValue({ id: 'user-123' });
      (repo.create as any).mockResolvedValue({
        id: '1',
        ...dto,
      });

      const result = await service.create(dto, 'current-user');

      expect(prisma.thread.findUnique).toHaveBeenCalledWith({
        where: { id: 'thread-123' },
        select: { id: true },
      });
      expect(prisma.threadMember.findUnique).toHaveBeenCalledWith({
        where: {
          threadId_entity_entityId: {
            threadId: 'thread-123',
            entity: 'USER',
            entityId: 'user-123',
          },
        },
      });
      expect(repo.create).toHaveBeenCalledWith({
        ...dto,
        createdById: 'current-user',
      });
      expect(result).toMatchObject({ id: '1' });
    });

    it('deve lançar NotFoundException quando thread não existe', async () => {
      const dto = {
        entity: 'USER' as any,
        entityId: 'user-123',
        threadId: 'thread-123',
        status: 'ACTIVE',
        metadata: {},
      };

      prisma.thread.findUnique.mockResolvedValue(null);

      await expect(service.create(dto, 'current-user')).rejects.toBeInstanceOf(
        NotFoundException,
      );

      expect(prisma.thread.findUnique).toHaveBeenCalledWith({
        where: { id: 'thread-123' },
        select: { id: true },
      });
    });

    it('deve lançar ConflictException quando member já existe', async () => {
      const dto = {
        entity: 'USER' as any,
        entityId: 'user-123',
        threadId: 'thread-123',
        status: 'ACTIVE',
        metadata: {},
      };

      prisma.thread.findUnique.mockResolvedValue({ id: 'thread-123' });
      prisma.threadMember.findUnique.mockResolvedValue({
        id: 'existing-member',
      });

      await expect(service.create(dto, 'current-user')).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it('deve lançar NotFoundException quando entidade user não existe', async () => {
      const dto = {
        entity: 'USER' as any,
        entityId: 'user-123',
        threadId: 'thread-123',
        status: 'ACTIVE',
        metadata: {},
      };

      prisma.thread.findUnique.mockResolvedValue({ id: 'thread-123' });
      prisma.threadMember.findUnique.mockResolvedValue(null);
      prisma.profile.findUnique.mockResolvedValue(null);

      await expect(service.create(dto, 'current-user')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('findAll', () => {
    it('deve utilizar queryParser e repo.findWithQuery', async () => {
      const query = { where: { status: 'ACTIVE' } } as any;
      (repo.findWithQuery as any).mockResolvedValue([{ id: '1' }]);

      const result = await service.findAll(query);

      expect(queryParser.parseQuery).toHaveBeenCalledWith(query);
      expect(repo.findWithQuery).toHaveBeenCalled();
      expect(result).toEqual([{ id: '1' }]);
    });
  });

  describe('findOne', () => {
    it('deve retornar thread member quando existe', async () => {
      (repo.findById as any).mockResolvedValue({ id: '1' });

      const result = await service.findOne('1');

      expect(repo.findById).toHaveBeenCalledWith('1');
      expect(result).toEqual({ id: '1' });
    });

    it('deve lançar NotFoundException quando não existe', async () => {
      (repo.findById as any).mockResolvedValue(null);

      await expect(service.findOne('1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('findByThread', () => {
    it('deve buscar thread members por thread ID', async () => {
      const mockMembers = [{ id: '1', threadId: 'thread-123' }];
      prisma.threadMember.findMany.mockResolvedValue(mockMembers);

      const result = await service.findByThread('thread-123');

      expect(prisma.threadMember.findMany).toHaveBeenCalledWith({
        where: { threadId: 'thread-123' },
        include: {
          createdBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          thread: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      });
      expect(result).toEqual(mockMembers);
    });
  });

  describe('findByEntity', () => {
    it('deve buscar thread members por entity e entityId', async () => {
      const mockMembers = [{ id: '1', entity: 'USER', entityId: 'user-123' }];
      prisma.threadMember.findMany.mockResolvedValue(mockMembers);

      const result = await service.findByEntity('USER', 'user-123');

      expect(prisma.threadMember.findMany).toHaveBeenCalledWith({
        where: {
          entity: 'USER',
          entityId: 'user-123',
        },
        include: {
          createdBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          thread: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      });
      expect(result).toEqual(mockMembers);
    });
  });

  describe('update', () => {
    it('deve atualizar thread member quando existe', async () => {
      (repo.findById as any).mockResolvedValue({ id: '1' });
      (repo.update as any).mockResolvedValue({ id: '1', status: 'INACTIVE' });

      const result = await service.update('1', { status: 'INACTIVE' });

      expect(repo.findById).toHaveBeenCalledWith('1');
      expect(repo.update).toHaveBeenCalledWith('1', { status: 'INACTIVE' });
      expect(result).toEqual({ id: '1', status: 'INACTIVE' });
    });

    it('deve lançar NotFoundException quando thread member não existe', async () => {
      (repo.findById as any).mockResolvedValue(null);

      await expect(
        service.update('1', { status: 'INACTIVE' }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('remove', () => {
    it('deve remover thread member quando existe', async () => {
      (repo.findById as any).mockResolvedValue({ id: '1' });
      (repo.hardDelete as any).mockResolvedValue({ id: '1' });

      const result = await service.remove('1');

      expect(repo.findById).toHaveBeenCalledWith('1');
      expect(repo.hardDelete).toHaveBeenCalledWith('1');
      expect(result).toEqual({ id: '1' });
    });

    it('deve lançar NotFoundException quando thread member não existe', async () => {
      (repo.findById as any).mockResolvedValue(null);

      await expect(service.remove('1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('hardDelete', () => {
    it('deve deletar permanentemente thread member quando existe', async () => {
      (repo.findById as any).mockResolvedValue({ id: '1' });
      (repo.delete as any).mockResolvedValue({ id: '1' });

      const result = await service.hardDelete('1');

      expect(repo.findById).toHaveBeenCalledWith('1');
      expect(repo.delete).toHaveBeenCalledWith('1');
      expect(result).toEqual({ id: '1' });
    });

    it('deve lançar NotFoundException quando thread member não existe', async () => {
      (repo.findById as any).mockResolvedValue(null);

      await expect(service.hardDelete('1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('count', () => {
    it('deve utilizar queryParser e repo.count', async () => {
      const query = { where: { status: 'ACTIVE' } } as any;
      (repo.count as any).mockResolvedValue(10);

      const result = await service.count(query);

      expect(queryParser.parseQuery).toHaveBeenCalledWith(query);
      expect(repo.count).toHaveBeenCalled();
      expect(result).toEqual(10);
    });
  });

  describe('exists', () => {
    it('deve utilizar repo.exists', async () => {
      (repo.exists as any).mockResolvedValue(true);

      const result = await service.exists({ id: '1' });

      expect(repo.exists).toHaveBeenCalledWith({ id: '1' });
      expect(result).toBe(true);
    });
  });
});
