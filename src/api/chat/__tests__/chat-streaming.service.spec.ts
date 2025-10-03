import { Test, TestingModule } from '@nestjs/testing';
import { ChatStreamingService } from '../chat-streaming.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { TokenUsageService } from '../../../services/token-usage.service';
import { AgentVoltService } from '../../../services/agent-volt.service';
import { AgnoService } from '../../../services/agno.service';
import { AgentService } from '../../agent/agent.service';
import { ThreadService } from '../../thread/thread.service';
import { DialogService } from '../../dialog/dialog.service';
import { Readable } from 'stream';

describe('ChatStreamingService - Timeout Tests', () => {
  let service: ChatStreamingService;
  let mockPrismaService: jest.Mocked<PrismaService>;

  beforeEach(async () => {
    const mockPrisma = {
      thread: {
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      dialog: {
        create: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatStreamingService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
        {
          provide: TokenUsageService,
          useValue: {},
        },
        {
          provide: AgentVoltService,
          useValue: {},
        },
        {
          provide: AgnoService,
          useValue: {},
        },
        {
          provide: AgentService,
          useValue: {},
        },
        {
          provide: ThreadService,
          useValue: {},
        },
        {
          provide: DialogService,
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<ChatStreamingService>(ChatStreamingService);
    mockPrismaService = module.get(PrismaService);
  });

  describe('Stream Timeout', () => {
    it('should timeout when no data received within inactivity timeout', async () => {
      // Criar um stream mock que não envia dados
      const mockStream = new Readable({
        read() {
          // Não envia dados intencionalmente para simular timeout
        }
      });

      const inactivityTimeout = 1000; // 1 segundo para teste rápido

      // Executar createStream com timeout curto
      const promise = service.createStream({
        agentVoltStream: mockStream,
        isChatStreaming: false,
        inactivityTimeout,
      });

      // Aguardar timeout - deve falhar com erro específico
      await expect(promise).rejects.toThrow('Stream timeout - inatividade');
    }, 5000); // 5 segundos de timeout para o teste
  });
});
