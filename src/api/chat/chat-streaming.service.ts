import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Agent, Dialog, Prisma, Thread } from '@prisma/client';
import {
  createUIMessageStream,
  createUIMessageStreamResponse,
  UIDataTypes,
  UIMessage,
  UITools,
} from 'ai';
import { randomUUID } from 'crypto';
import { Response } from 'express';
import { WebhookRequest } from 'src/types/webhook-request';
import Stream from 'stream';
import { PrismaService } from '../../prisma/prisma.service';
import { AgentVoltService } from '../../services/agent-volt.service';
import { AgnoService } from '../../services/agno.service';
import { TokenUsageService } from '../../services/token-usage.service';
import { AgentService } from '../agent/agent.service';
import { DialogService } from '../dialog/dialog.service';
import { CreateDialogDto } from '../dialog/dto/create-dialog';
import { CreateThreadDto } from '../thread/dto/create-thread';
import { ThreadService } from '../thread/thread.service';
import { AgentWithPayload } from './chat.service';
import { InitStreamingDto } from './dto/init-streaming.dto';

interface MsgStreaming extends UIMessage<unknown, UIDataTypes, UITools> { }

interface StreamPart {
  type:
  | 'step-start'
  | 'step-end'
  | 'reasoning'
  | 'text'
  | 'tool-call'
  | 'tool-result';
  text?: string;
  state?:
  | 'streaming'
  | 'done'
  | 'input-available'
  | 'output-available'
  | 'error';
  toolName?: string;
  toolCallId?: string;
  args?: any;
  result?: any;
  inputText?: string;
  error?: string;
}

export interface StructuredStreamResponse {
  id: string;
  role: 'assistant';
  parts: StreamPart[];
  content: string;
}

@Injectable()
export class ChatStreamingService {
  private readonly logger = new Logger(ChatStreamingService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly tokenUsageService: TokenUsageService,
    private readonly agentVoltService: AgentVoltService,
    private readonly agnoService: AgnoService,
    private readonly agentService: AgentService,
    private readonly threadService: ThreadService,
    private readonly dialogService: DialogService,
  ) { }

  public async streamingAi(dto: InitStreamingDto, res: Response) {
    const { agentId, userId, threadId } = dto;

    let message = { ...dto.message } as MsgStreaming;

    const agent = await this.getAgent({ agentId, userId });

    if (!agent) {
      throw new NotFoundException('Agente não encontrado');
    }

    if (agent.status == 'INACTIVE') {
      throw new BadRequestException('Agente inativo');
    }

    const text = this.extractTextFromMessage(message);
    const thread = await this.getOrCreateThread({ agent, dto, text });
    console.log('Thread encontrada ou criada:', thread.id);
    const userDialog = await this.createDialog({
      thread,
      content: [...message.parts],
      sender: {
        entity: 'USER',
        identifier: userId,
        name: 'Usuário',
        app: 'WEB_CHAT',
      },
      destination: {
        entity: 'AGENT',
        identifier: agent.id,
        name: agent.name,
        app: 'AGENT',
      },
      metadata: {
        userId: dto.userId,
        agentId: agent.id,
        timestamp: new Date().toISOString(),
      },
    });
    console.log('Dialogo do usuário criado:', userDialog.id);

    await this.streamWithVoltAgent({
      agent,
      text,
      userId,
      thread,
      res,
      isWidget: dto.isWidget,
    });

    // TODO: Implementar lógica de streaming aqui
  }

  private async getOrCreateThread({
    agent,
    dto,
    text,
  }: {
    agent: Agent;
    dto: InitStreamingDto;
    text: string | null;
  }): Promise<Thread> {
    let thread = dto.threadId
      ? await this.threadService.findOne(dto.threadId)
      : null;

    const responsable:
      | WebhookRequest['sender']
      | WebhookRequest['destination'] = {
      entity: 'AGENT',
      identifier: agent.id,
      name: agent.name,
      app: 'AGENT',
    };

    if (!thread) {
      console.log('Criando thread...');

      const threadData: Prisma.ThreadCreateInput = {
        title: text
          ? text.length > 30
            ? text.slice(0, 30).trim() + '...'
            : text.trim()
          : 'Nova conversa',
        responsable: responsable as any,
        agents: {
          connect: {
            id: agent.id,
          },
        },
        members: {
          create: {
            entity: 'USER',
            entityId: dto.userId,
          },
        },
      };

      thread = await this.threadService.create(threadData as CreateThreadDto);
    }

    return thread;
  }

  public async createDialog({
    thread,
    content,
    sender,
    destination,
    metadata,
  }: {
    thread: Thread;
    content: any;
    sender: WebhookRequest['sender'];
    destination: WebhookRequest['destination'];
    metadata?:
    | Prisma.NullableJsonNullValueInput
    | Prisma.InputJsonValue
    | undefined;
  }): Promise<Dialog> {
    const dialogData: Prisma.DialogCreateInput = {
      thread: {
        connect: {
          id: thread.id,
        },
      },
      sender: sender as any,
      destination: destination as any,
      content: content,
      metadata: metadata,
      timestamp: new Date(),
    };

    const dialog = await this.dialogService.create(
      dialogData as CreateDialogDto,
    );

    return dialog;
  }

  private extractTextFromMessage(message: MsgStreaming) {
    return message.parts && message.parts.length > 0
      ? message.parts.map((part: any) => part.text || part.content).join('')
      : null;
  }

  public async getAgent({
    agentId,
    userId,
  }: {
    agentId: string;
    userId?: string;
  }) {
    try {
      return await this.prisma.agent.findUnique({
        where: { id: agentId },
        include: {
          ...this.getAgentInclude(userId),
          subagents: {
            include: {
              ...this.getAgentInclude(userId),
            },
          },
        },
      });
    } catch (error) {
      throw new NotFoundException('Agente não encontrado');
    }
  }

  private async streamWithVoltAgent({
    agent,
    text,
    userId,
    thread,
    res,
    isWidget,
  }: {
    agent: AgentWithPayload;
    text: string | null;
    userId: string;

    thread: Thread;
    res: Response;
    isWidget: boolean;
  }) {
    this.logger.log(
      `🚀 Iniciando stream com AgentVolt para agente ${agent.slug}`,
    );

    // Verificar se o agente já foi inicializado no AgentVolt
    const isInitialized = await this.agentVoltService.isAgentInitialized(
      agent.slug,
    );

    if (!isInitialized) {
      this.logger.log(`🔄 Inicializando agente ${agent.slug} no AgentVolt...`);
      const success = await this.agentVoltService.initializeAgent({
        slug: agent.slug,
        name: agent.name,
        instructions: agent.instructions,
        model: {
          temperature: 0.7,
          maxTokens: 4000,
        },
      });

      if (!success) {
        throw new Error('Falha ao inicializar agente no AgentVolt');
      }
    }

    const agentVoltStream = await this.agentVoltService.streamWithAgentVolt(
      agent.id,
      text,
      userId,
      thread.id,
      agent,
      {
        contextLimit: 10,
        temperature: 0.7,
        maxTokens: 1000,
      },
    );


    // agentVoltStream.pipe(res)
    // return

    this.createStream({
      res,
      agentVoltStream,
    }).then(structuredResponse => {
      console.log(
        'Resposta estruturada:',
        JSON.stringify(structuredResponse, null, 2),
      );

      // Salvar dialog com estrutura completa compatível com useChat
      const assistantDialog = this.createDialog({
        thread,
        content: structuredResponse.parts, // Salvar os parts estruturados

        sender: {
          entity: 'AGENT',
          identifier: agent.id,
          name: agent.name,
          app: 'AGENT',
        },
        destination: {
          entity: 'USER',
          identifier: userId,
          name: 'Usuário',
          app: 'WEB_CHAT',
        },
        metadata: {
          userId: userId,
          agentId: agent.id,
          timestamp: new Date().toISOString(),
        },
      });

    });


  }

  public async createStream({
    res,
    agentVoltStream,
    isChatStreaming = true,
    inactivityTimeout = 120000, // 2 minutos sem dados = falha
  }: {
    res?: Response;
    agentVoltStream: Stream.Readable;
    isChatStreaming?: boolean;
    inactivityTimeout?: number;
  }): Promise<StructuredStreamResponse> {
    if (isChatStreaming && res) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('x-vercel-ai-ui-message-stream', 'v1');
    }

    // Buffers para construir o resultado estruturado
    let reasoningBuffer = '';
    let textBuffer = '';
    const parts: StreamPart[] = [{ type: 'step-start' }];
    let isStreamingText = false;
    let isStreamingReasoning = false;
    let buffer = ''; // Buffer para lidar com dados concatenados
    let inactivityTimer: NodeJS.Timeout;
    let lastChunkTime = Date.now();

    const resetInactivityTimer = () => {
      if (inactivityTimer) clearTimeout(inactivityTimer);
      lastChunkTime = Date.now();

      inactivityTimer = setTimeout(() => {
        console.error(`❌ Stream timeout: sem dados por ${inactivityTimeout}ms`);
        agentVoltStream.destroy(new Error('Stream timeout - inatividade'));
      }, inactivityTimeout);
    };

    const promise = new Promise<StructuredStreamResponse>((resolve, reject) => {
      // Iniciar monitoramento de inatividade
      resetInactivityTimer();

      agentVoltStream.on('data', (chunk: Buffer) => {
        // Resetar timer a cada chunk recebido
        resetInactivityTimer();

        // Adicionar chunk ao buffer
        buffer += chunk.toString();

        // Processar linhas completas
        const lines = buffer.split('\n');
        // Manter a última linha no buffer se não terminar com \n
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.trim() === '') continue;

          if (line.startsWith('data: ')) {
            const jsonData = line.slice(6);

            if (jsonData === '[DONE]') {
              this.logger.log('Stream finalizado');

              // Finalizar buffers pendentes
              if (isStreamingReasoning && reasoningBuffer) {
                parts.push({
                  type: 'reasoning',
                  text: reasoningBuffer,
                  state: 'done',
                });
              }

              if (isStreamingText && textBuffer) {
                parts.push({
                  type: 'text',
                  text: textBuffer,
                  state: 'done',
                });
              }

              // Se não há partes de texto mas há conteúdo, criar uma parte de texto
              // Mas só se não existir nenhuma parte de texto já criada
              if (!isStreamingText && textBuffer && textBuffer.trim()) {
                const hasTextPart = parts.some(p => p.type === 'text');
                if (!hasTextPart) {
                  parts.push({
                    type: 'text',
                    text: textBuffer,
                    state: 'done',
                  });
                }
              }

              parts.push({ type: 'step-end' });

              // Criar objeto final estruturado compatível com useChat
              const finalMessage = {
                id: randomUUID(),
                role: 'assistant' as const,
                parts: parts,
                content: textBuffer, // Para compatibilidade
              };

              if (isChatStreaming) {
                res?.end();
              }
              resolve(finalMessage);
              return;
            }

            if (jsonData !== '[DONE]') {
              try {
                // Log do JSON recebido para debug


                // Tentar parsear o JSON
                let data;
                try {
                  data = JSON.parse(jsonData);

                } catch (parseError) {
                  console.error('❌ Erro ao fazer parse do JSON:', parseError);
                  console.error('JSON que causou erro:', jsonData);

                  // Tentar extrair texto usando regex como fallback
                  const textMatch = jsonData.match(/"delta":"([^"]+)"/);
                  if (textMatch) {
                    const extractedText = textMatch[1];
                    console.log('✅ Texto extraído via regex:', extractedText);

                    // Criar um objeto de dados válido com o texto extraído
                    data = {
                      type: 'text-delta',
                      id: 'txt-0',
                      delta: extractedText
                    };
                    console.log('Data reconstruída:', data);
                  } else {
                    console.error('❌ Não foi possível extrair texto do JSON malformado');
                    // Tentar extrair qualquer texto que possa estar no JSON
                    const anyTextMatch = jsonData.match(/"([^"]+)"/);
                    if (anyTextMatch) {
                      const extractedText = anyTextMatch[1];
                      console.log('✅ Texto genérico extraído:', extractedText);
                      data = {
                        type: 'text-delta',
                        id: 'txt-0',
                        delta: extractedText
                      };
                    } else {
                      continue; // Pular esta linha se não conseguir extrair nada
                    }
                  }
                }

                // Processar diferentes tipos de eventos do streaming
                this.processStreamEvent(data, {
                  reasoningBuffer: () => reasoningBuffer,
                  setReasoningBuffer: (value: string) => {
                    reasoningBuffer = value;
                  },
                  textBuffer: () => textBuffer,
                  setTextBuffer: (value: string) => {
                    textBuffer = value;
                  },
                  parts,
                  setIsStreamingReasoning: (value: boolean) => {
                    isStreamingReasoning = value;
                  },
                  setIsStreamingText: (value: boolean) => {
                    isStreamingText = value;
                  },
                });

                // Criar stream para o frontend
                const stream = createUIMessageStream({
                  execute: ({ writer }) => {
                    writer.write(data as any);
                  },
                });

                const res2 = createUIMessageStreamResponse({ stream });

                if (res2.body) {
                  const reader = res2.body.getReader();
                  const pump = async () => {
                    const { done, value } = await reader.read();
                    if (done) return;
                    if (isChatStreaming) {
                      res?.write(value);
                    }
                    pump();
                  };
                  pump();
                }
              } catch (error) {
                this.logger.error('Erro ao processar dados do stream:', error);
                this.logger.error('JSON que causou erro:', jsonData);

                // Tentar extrair texto mesmo com erro de parsing
                if (jsonData && typeof jsonData === 'string') {
                  // Procurar por padrões de texto no JSON malformado
                  const textMatch = jsonData.match(/"text":\s*"([^"]*)"/);
                  if (textMatch && textMatch[1]) {
                    const extractedText = textMatch[1];
                    textBuffer += extractedText;
                    console.log(
                      'Texto extraído de JSON malformado:',
                      extractedText,
                    );
                  }
                }
              }
            }
          }
        }
      });

      agentVoltStream.on('error', (err) => {
        clearTimeout(inactivityTimer);
        this.logger.error('Erro no stream do AgentVolt:', err);
        reject(err);
      });

      agentVoltStream.on('end', (event) => {
        clearTimeout(inactivityTimer);
        if (!res?.headersSent) {
          if (isChatStreaming) {
            res?.end();
          }
          console.log('Stream do AgentVolt finalizado', event);
        }
      });

      agentVoltStream.on('pause', (event) => {
        console.log('Stream do AgentVolt pausado', event);
      });

      agentVoltStream.on('resume', (event) => {
        console.log('Stream do AgentVolt retomado', event);
      });

      agentVoltStream.on('close', (event) => {
        console.log('Stream do AgentVolt fechado', event);
      });
    });

    return promise;
  }

  private processStreamEvent(
    event: any,
    context: {
      reasoningBuffer: () => string;
      setReasoningBuffer: (value: string) => void;
      textBuffer: () => string;
      setTextBuffer: (value: string) => void;
      parts: StreamPart[];
      setIsStreamingReasoning: (value: boolean) => void;
      setIsStreamingText: (value: boolean) => void;
    },
  ) {
    const {
      reasoningBuffer,
      setReasoningBuffer,
      textBuffer,
      setTextBuffer,
      parts,
      setIsStreamingReasoning,
      setIsStreamingText,
    } = context;

    switch (event.type) {
      case 'start':
        // Início do streaming - pode ser usado para inicialização
        break;

      case 'start-step':
        parts.push({
          type: 'step-start',
          state: 'streaming',
        });
        break;

      case 'finish-step':
        parts.push({
          type: 'step-end',
          state: 'done',
        });
        break;

      case 'reasoning-start':
        setIsStreamingReasoning(true);
        parts.push({
          type: 'reasoning',
          text: '',
          state: 'streaming',
        });
        break;

      case 'reasoning-delta':
        if (event.delta) {
          const newReasoningBuffer = reasoningBuffer() + event.delta;
          setReasoningBuffer(newReasoningBuffer);

          // Atualizar o part de reasoning em streaming
          const reasoningPart = parts.find(
            (p) => p.type === 'reasoning' && p.state === 'streaming',
          );
          if (reasoningPart) {
            reasoningPart.text = newReasoningBuffer;
          }
        }
        break;

      case 'reasoning-end':
        setIsStreamingReasoning(false);
        const reasoningPart = parts.find(
          (p) => p.type === 'reasoning' && p.state === 'streaming',
        );
        if (reasoningPart) {
          reasoningPart.state = 'done';
          reasoningPart.text = reasoningBuffer();
        }
        break;

      case 'text-start':
        setIsStreamingText(true);
        parts.push({
          type: 'text',
          text: '',
          state: 'streaming',
        });
        break;

      case 'text-delta':
        if (event.delta) {
          const newTextBuffer = textBuffer() + event.delta;
          setTextBuffer(newTextBuffer);

          // Atualizar o part de text em streaming
          const textPart = parts.find(
            (p) => p.type === 'text' && p.state === 'streaming',
          );
          if (textPart) {
            textPart.text = newTextBuffer;
          }
        }
        break;

      case 'text-end':
        setIsStreamingText(false);
        const textPart = parts.find(
          (p) => p.type === 'text' && p.state === 'streaming',
        );
        if (textPart) {
          textPart.state = 'done';
          textPart.text = textBuffer();
        }
        break;

      case 'tool-call':
        parts.push({
          type: 'tool-call',
          toolName: event.toolName,
          args: event.args,
          state: 'streaming',
        });
        break;

      case 'tool-input-start':
        // Início do input de uma tool call
        parts.push({
          type: 'tool-call',
          toolName: event.toolName,
          toolCallId: event.toolCallId,
          args: {},
          state: 'streaming',
        });
        break;

      case 'tool-input-delta':
        // Delta do input da tool call
        if (event.inputTextDelta && event.toolCallId) {
          // Encontrar a tool call correspondente e atualizar input
          const toolPart = parts.find(
            (p) =>
              p.type === 'tool-call' &&
              (p as any).toolCallId === event.toolCallId &&
              p.state === 'streaming',
          );
          if (toolPart) {
            try {
              // Tentar parsear o JSON acumulado
              (toolPart as any).args = JSON.parse(event.inputTextDelta);
            } catch {
              // Se não conseguir parsear, manter como string
              (toolPart as any).inputText = event.inputTextDelta;
            }
          }
        }
        break;

      case 'tool-input-available':
        // Input da tool call disponível
        if (event.toolCallId && event.input) {
          const toolPart = parts.find(
            (p) =>
              p.type === 'tool-call' &&
              (p as any).toolCallId === event.toolCallId &&
              p.state === 'streaming',
          );
          if (toolPart) {
            (toolPart as any).args = event.input;
            (toolPart as any).state = 'input-available';
          }
        }
        break;

      case 'tool-output-available':
        // Output da tool call disponível
        if (event.toolCallId && event.output) {
          const toolPart = parts.find(
            (p) =>
              p.type === 'tool-call' &&
              (p as any).toolCallId === event.toolCallId,
          );
          if (toolPart) {
            (toolPart as any).result = event.output;
            (toolPart as any).state = 'output-available';
          } else {
            // Criar novo part se não encontrar
            parts.push({
              type: 'tool-result',
              toolCallId: event.toolCallId,
              result: event.output,
              state: 'done',
            } as any);
          }
        }
        break;

      case 'tool-result':
        parts.push({
          type: 'tool-result',
          toolName: event.toolName,
          result: event.result,
          state: 'done',
        });
        break;

      case 'tool-input-error':
        // Erro no input da tool call
        const inputErrorPart = parts.find(
          (p) =>
            p.type === 'tool-call' &&
            (p as any).toolCallId === event.toolCallId,
        );
        if (inputErrorPart) {
          (inputErrorPart as any).state = 'error';
          (inputErrorPart as any).error = event.errorText;
        } else {
          // Criar novo part de erro se não encontrar a tool call
          parts.push({
            type: 'tool-call',
            toolName: event.toolName,
            toolCallId: event.toolCallId,
            state: 'error',
            error: event.errorText,
          } as any);
        }
        break;

      case 'tool-output-error':
        // Erro no output da tool call
        const outputErrorPart = parts.find(
          (p) =>
            p.type === 'tool-call' &&
            (p as any).toolCallId === event.toolCallId,
        );
        if (outputErrorPart) {
          (outputErrorPart as any).state = 'error';
          (outputErrorPart as any).error = event.errorText;
        } else {
          // Criar novo part de erro se não encontrar a tool call
          parts.push({
            type: 'tool-result',
            toolCallId: event.toolCallId,
            state: 'error',
            error: event.errorText,
          } as any);
        }
        break;

      default:
        console.log('Evento não tratado:', event.type, event);
        // Capturar outros tipos de eventos que possam vir do AgentVolt
        if (event.content || event.text || event.delta) {
          const content = event.content || event.text || event.delta;
          const newTextBuffer = textBuffer() + content;
          setTextBuffer(newTextBuffer);

          // Se é um evento de texto, criar uma parte de texto
          if (
            event.type === 'text' ||
            event.type === 'content' ||
            event.type === 'text-delta'
          ) {
            parts.push({
              type: 'text',
              text: content,
              state: 'done',
            });
          }
        }
        break;
    }
  }

  private getAgentInclude(userId?: string) {
    return {
      model: {
        include: {
          provider: true,
        },
      },
      workspace: {
        include: {
          members: userId
            ? {
              where: { profileId: userId },
            }
            : true,
        },
      },
      vectorStore: {
        include: {
          files: true,
        },
      },
      credentials: {
        include: {
          mcpServer: true,
        },
      },
      tools: true,
    };
  }
}
