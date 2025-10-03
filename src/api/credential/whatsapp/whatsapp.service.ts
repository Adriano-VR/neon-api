// import { Boom } from '@hapi/boom';
// import {
//   BadRequestException,
//   ForbiddenException,
//   Injectable,
//   Logger,
//   NotFoundException,
//   OnModuleInit,
// } from '@nestjs/common';
// import { Contact, Dialog, Thread } from '@prisma/client';
// import makeWASocket, {
//   Browsers,
//   DisconnectReason,
//   fetchLatestBaileysVersion,
//   makeCacheableSignalKeyStore,
// } from 'baileys';
// import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
// import { WebhookRequest } from 'src/types/webhook-request';
// import { v4 as uuidv4 } from 'uuid';
// import { PrismaService } from '../../../prisma/prisma.service';
// import { useMultiFileAuthState } from '../../../utils/use-multi-files-auth-state';
// import { ContactService } from '../../contact/contact.service';
// import { CreateContactDto } from '../../contact/dto/create-contact';
// import { DialogService } from '../../dialog/dialog.service';
// import { CreateDialogDto } from '../../dialog/dto/create-dialog';
// import { CreateThreadDto } from '../../thread/dto/create-thread';
// import { ThreadService } from '../../thread/thread.service';
// import { ThreadMemberService } from '../../thread_member/thread-member.service';
// import { AgnoAgentService, AgnoResponse } from './agno-agent.service';
// import { PairingCodeDto } from './dto/pairing-code.dto';
// import { SendMessageDto } from './dto/send-message.dto';
// import {
//   BaileysDataFormatter,
//   isValidBaileysWebSocketEvent,
// } from './types/whatsapp-events.types';

// interface WhatsAppSession {
//   socket: any;
//   qrCode?: string;
//   status: string;
//   sessionId: string;
//   allowReconnect: boolean;
//   lastError?: {
//     message: string;
//     timestamp: Date;
//     retryCount: number;
//   };
// }

// // Cache para contatos e threads para melhorar performance
// interface ContactCache {
//   contact: Contact;
//   timestamp: number;
// }

// interface ThreadCache {
//   thread: Thread;
//   timestamp: number;
// }

// // Interface para configuração de retry
// interface RetryConfig {
//   maxRetries: number;
//   baseDelay: number;
//   maxDelay: number;
//   backoffMultiplier: number;
// }

// @Injectable()
// export class WhatsappService implements OnModuleInit {
//   private readonly logger = new Logger(WhatsappService.name);
//   private sessions: Map<string, WhatsAppSession> = new Map();

//   // Cache para melhorar performance
//   private contactCache: Map<string, ContactCache> = new Map();
//   private threadCache: Map<string, ThreadCache> = new Map();
//   private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutos

//   // Configuração de retry para operações críticas
//   private readonly retryConfig: RetryConfig = {
//     maxRetries: 3,
//     baseDelay: 1000, // 1 segundo
//     maxDelay: 30000, // 30 segundos
//     backoffMultiplier: 2,
//   };

//   // Contador de erros para monitoramento
//   private errorCounters: Map<string, number> = new Map();
//   private readonly MAX_ERRORS_PER_SESSION = 10;

//   // Configuração de proteção contra crashes
//   private readonly CRASH_PROTECTION = {
//     maxConsecutiveErrors: 5,
//     errorWindowMs: 60000, // 1 minuto
//     recoveryDelayMs: 10000, // 10 segundos
//     autoRestart: true,
//   };

//   // Histórico de erros para análise
//   private errorHistory: Map<
//     string,
//     Array<{
//       error: string;
//       timestamp: Date;
//       type: 'connection' | 'message' | 'auth' | 'unknown';
//     }>
//   > = new Map();

//   private logSocketOn(eventName: string, sessionId: string): void {
//     const BLUE = '\x1b[34m';
//     const RESET = '\x1b[0m';
//     // Log somente para eventos do socket, com destaque azul
//     // Usando console.log para preservar as cores ANSI
//     console.log(`${BLUE}[${sessionId}] on ${eventName}${RESET}`);
//   }

//   /**
//    * 🛡️ Sistema de proteção contra crashes do WhatsApp
//    */
//   private recordError(
//     sessionId: string,
//     error: Error,
//     type: 'connection' | 'message' | 'auth' | 'unknown' = 'unknown',
//   ): void {
//     try {
//       // Registrar erro no histórico
//       if (!this.errorHistory.has(sessionId)) {
//         this.errorHistory.set(sessionId, []);
//       }

//       const history = this.errorHistory.get(sessionId)!;
//       history.push({
//         error: error.message,
//         timestamp: new Date(),
//         type,
//       });

//       // Manter apenas os últimos 20 erros
//       if (history.length > 20) {
//         history.splice(0, history.length - 20);
//       }

//       // Verificar se há muitos erros consecutivos
//       const recentErrors = history.filter(
//         (e) =>
//           Date.now() - e.timestamp.getTime() <
//           this.CRASH_PROTECTION.errorWindowMs,
//       );

//       if (recentErrors.length >= this.CRASH_PROTECTION.maxConsecutiveErrors) {
//         this.logger.error(
//           `🚨 CRÍTICO: Muitos erros consecutivos detectados para sessão ${sessionId}`,
//           {
//             sessionId,
//             errorCount: recentErrors.length,
//             lastError: error.message,
//           },
//         );

//         // Reiniciar sessão automaticamente se configurado
//         if (this.CRASH_PROTECTION.autoRestart) {
//           this.scheduleSessionRestart(sessionId);
//         }
//       }

//       this.logger.error(`❌ Erro registrado para sessão ${sessionId}:`, {
//         sessionId,
//         error: error.message,
//         type,
//         recentErrorCount: recentErrors.length,
//       });
//     } catch (recordError) {
//       this.logger.error('❌ Erro ao registrar erro:', recordError);
//     }
//   }

//   /**
//    * 🔄 Agenda reinicialização segura da sessão
//    */
//   private scheduleSessionRestart(sessionId: string): void {
//     try {
//       this.logger.warn(
//         `🔄 Agendando reinicialização da sessão ${sessionId} em ${this.CRASH_PROTECTION.recoveryDelayMs}ms`,
//       );

//       setTimeout(async () => {
//         try {
//           await this.safeRestartSession(sessionId);
//         } catch (restartError) {
//           this.logger.error(
//             `❌ Falha ao reiniciar sessão ${sessionId}:`,
//             restartError,
//           );
//         }
//       }, this.CRASH_PROTECTION.recoveryDelayMs);
//     } catch (error) {
//       this.logger.error(
//         `❌ Erro ao agendar reinicialização da sessão ${sessionId}:`,
//         error,
//       );
//     }
//   }

//   /**
//    * 🔄 Reinicialização segura da sessão
//    */
//   private async safeRestartSession(sessionId: string): Promise<void> {
//     try {
//       this.logger.log(
//         `🔄 Iniciando reinicialização segura da sessão ${sessionId}`,
//       );

//       // Limpar histórico de erros
//       this.errorHistory.delete(sessionId);
//       this.errorCounters.delete(sessionId);

//       // Fechar conexão atual se existir
//       const session = this.sessions.get(sessionId);
//       if (session?.socket) {
//         try {
//           session.socket.end();
//         } catch (closeError) {
//           this.logger.warn(
//             `⚠️ Erro ao fechar socket da sessão ${sessionId}:`,
//             closeError,
//           );
//         }
//       }

//       // Remover sessão da memória
//       this.sessions.delete(sessionId);

//       // Aguardar um pouco antes de reconectar
//       await new Promise((resolve) => setTimeout(resolve, 2000));

//       this.logger.log(`✅ Sessão ${sessionId} limpa e pronta para reconexão`);
//     } catch (error) {
//       this.logger.error(
//         `❌ Erro na reinicialização segura da sessão ${sessionId}:`,
//         error,
//       );
//     }
//   }

//   /**
//    * 🛡️ Monitor de saúde das sessões WhatsApp
//    */
//   private startSessionHealthMonitor(): void {
//     setInterval(() => {
//       try {
//         this.sessions.forEach((session, sessionId) => {
//           // Verificar se a sessão está com muitos erros
//           const errorCount = this.errorCounters.get(sessionId) || 0;
//           const recentErrors = this.errorHistory.get(sessionId) || [];

//           // Se há muitos erros recentes, considerar reiniciar
//           if (errorCount > this.MAX_ERRORS_PER_SESSION) {
//             this.logger.warn(
//               `⚠️ Sessão ${sessionId} com muitos erros (${errorCount}) - agendando reinicialização`,
//             );
//             this.scheduleSessionRestart(sessionId);
//           }

//           // Verificar se há erros consecutivos recentes
//           const recentErrorCount = recentErrors.filter(
//             (e) => Date.now() - e.timestamp.getTime() < 60000, // últimos 60 segundos
//           ).length;

//           if (recentErrorCount >= 3) {
//             this.logger.warn(
//               `⚠️ Sessão ${sessionId} com ${recentErrorCount} erros consecutivos - agendando reinicialização`,
//             );
//             this.scheduleSessionRestart(sessionId);
//           }
//         });
//       } catch (error) {
//         this.logger.error('❌ Erro no monitor de saúde das sessões:', error);
//       }
//     }, 30000); // Verificar a cada 30 segundos
//   }

//   /**
//    * 🛡️ Gerenciar conflito de sessões - desativar outras sessões
//    */
//   private async handleSessionConflict(
//     sessionId: string,
//     credentialId: string,
//   ): Promise<void> {
//     try {
//       this.logger.log(
//         `🛡️ Detectado conflito de sessões para integração ${credentialId}`,
//       );

//       // Buscar todas as sessões ativas da mesma integração
//       const activeSessions = await this.prisma.whatsappSession.findMany({
//         where: {
//           credentialId,
//           isActive: true,
//           sessionId: { not: sessionId }, // Excluir a sessão atual
//         },
//       });

//       this.logger.log(
//         `🔄 Desativando ${activeSessions.length} sessões conflitantes`,
//       );

//       // Desativar todas as outras sessões
//       for (const session of activeSessions) {
//         try {
//           // Remover da memória
//           this.sessions.delete(session.sessionId);

//           // Desativar no banco
//           await this.prisma.whatsappSession.update({
//             where: { id: session.id },
//             data: {
//               isActive: false,
//               status: 'DISCONNECTED',
//             },
//           });

//           this.logger.log(`✅ Sessão ${session.sessionId} desativada`);
//         } catch (error) {
//           this.logger.error(
//             `❌ Erro ao desativar sessão ${session.sessionId}:`,
//             error,
//           );
//         }
//       }

//       // Aguardar um pouco para o WhatsApp processar
//       await new Promise((resolve) => setTimeout(resolve, 5000));

//       const GREEN = '\x1b[32m';
//       const RESET = '\x1b[0m';
//       console.log(`${GREEN}✅ Conflito resolvido${RESET}`);

//       this.logger.log(`✅ Conflito de sessões resolvido`);
//     } catch (error) {
//       this.logger.error(`❌ Erro ao gerenciar conflito de sessões:`, error);
//     }
//   }

//   /**
//    * 🔄 Reconectar sessão automaticamente quando detectar problemas
//    */
//   private async reconnectSession(
//     sessionId: string,
//     credentialId: string,
//   ): Promise<void> {
//     try {
//       this.logger.log(
//         `🔄 Iniciando reconexão automática da sessão ${sessionId}`,
//       );

//       // Limpar sessão atual
//       const currentSession = this.sessions.get(sessionId);
//       if (currentSession?.socket) {
//         try {
//           currentSession.socket.end();
//         } catch (error) {
//           this.logger.warn(
//             `⚠️ Erro ao fechar socket da sessão ${sessionId}:`,
//             error,
//           );
//         }
//       }

//       // Remover da memória
//       this.sessions.delete(sessionId);

//       // Aguardar um pouco
//       await new Promise((resolve) => setTimeout(resolve, 3000));

//       // Tentar reconectar
//       await this.initializeWhatsAppConnection(sessionId, credentialId);

//       // Aguardar conexão estar pronta
//       await this.waitForConnectionReady(sessionId);

//       this.logger.log(`✅ Sessão ${sessionId} reconectada com sucesso`);
//     } catch (error) {
//       this.logger.error(`❌ Falha na reconexão da sessão ${sessionId}:`, error);
//       throw error;
//     }
//   }

//   /**
//    * ⏳ Aguardar conexão estar completamente pronta
//    */
//   private async waitForConnectionReady(
//     sessionId: string,
//     timeoutMs: number = 30000,
//   ): Promise<void> {
//     const startTime = Date.now();

//     while (Date.now() - startTime < timeoutMs) {
//       const session = this.sessions.get(sessionId);

//       if (
//         session?.socket?.user?.id &&
//         session.socket.ws?.readyState === 1 &&
//         session.status === 'CONNECTED'
//       ) {
//         this.logger.log(`✅ Conexão ${sessionId} está pronta para uso`);
//         return;
//       }

//       this.logger.log(`⏳ Aguardando conexão ${sessionId} ficar pronta...`);
//       await new Promise((resolve) => setTimeout(resolve, 1000));
//     }

//     throw new Error(`Timeout aguardando conexão ${sessionId} ficar pronta`);
//   }

//   /**
//    * 🛡️ Sistema de recuperação automática de sessões
//    */
//   private async autoRecoverSession(sessionId: string): Promise<void> {
//     try {
//       this.logger.log(
//         `🔄 Iniciando recuperação automática da sessão ${sessionId}`,
//       );

//       // Verificar se a sessão existe no banco
//       const dbSession = await this.prisma.whatsappSession.findFirst({
//         where: { sessionId },
//       });

//       if (!dbSession) {
//         this.logger.warn(
//           `⚠️ Sessão ${sessionId} não encontrada no banco - pulando recuperação`,
//         );
//         return;
//       }

//       // Se a sessão está ativa no banco mas não na memória, tentar reconectar
//       if (dbSession.isActive && !this.sessions.has(sessionId)) {
//         this.logger.log(
//           `🔄 Tentando reconectar sessão ${sessionId} que está ativa no banco`,
//         );

//         // Limpar dados da sessão no banco para forçar nova conexão
//         await this.prisma.whatsappSession.updateMany({
//           where: { sessionId },
//           data: {
//             status: 'DISCONNECTED',
//             qrCode: null,
//           },
//         });

//         this.logger.log(`✅ Sessão ${sessionId} preparada para reconexão`);
//       }
//     } catch (error) {
//       this.logger.error(
//         `❌ Erro na recuperação automática da sessão ${sessionId}:`,
//         error,
//       );
//     }
//   }

//   /**
//    * 🛡️ Wrapper específico para operações do Baileys com proteção máxima
//    */
//   private async executeBaileysWithProtection<T>(
//     operation: () => Promise<T>,
//     sessionId: string,
//     operationName: string,
//   ): Promise<T> {
//     try {
//       return await operation();
//     } catch (error) {
//       // 🔧 Log detalhado do erro do Baileys
//       this.logger.error(`📱 Erro do Baileys em ${operationName}:`, {
//         sessionId,
//         operationName,
//         error: error.message,
//         stack: error.stack,
//         timestamp: new Date().toISOString(),
//       });

//       // 🛡️ Verificar se é um erro que pode derrubar a aplicação
//       const errorMessage = error.message?.toLowerCase() || '';

//       // Lista de erros do Baileys que NÃO devem derrubar a aplicação
//       const safeBaileysErrors = [
//         'connection closed',
//         'stream errored',
//         'conflict',
//         'precondition required',
//         'logged out',
//         'connection update',
//         'qr code expired',
//         'authentication failed',
//         'session expired',
//         'invalid session',
//         'connection timeout',
//         'network error',
//         'socket hang up',
//         'read econnreset',
//         'write econnreset',
//         'connect etimedout',
//         'connect econnrefused',
//         'econnreset',
//         'etimedout',
//         'econnrefused',
//         'enotfound',
//         'socket closed',
//         'connection lost',
//         'authentication error',
//         'session not found',
//         'invalid qr code',
//         'qr code timeout',
//         'connection failed',
//         'reconnect failed',
//         'auth error',
//         'credential error',
//         'key error',
//         'signal error',
//         'message error',
//         'media error',
//         'group error',
//         'contact error',
//         'chat error',
//         'presence error',
//         'call error',
//         'blocklist error',
//         'label error',
//         'history error',
//         'receipt error',
//         'reaction error',
//         'update error',
//         'upsert error',
//         'delete error',
//         'set error',
//         'phone number error',
//         'participant error',
//         'join request error',
//         'association error',
//         'edit error',
//         'media update error',
//         'messaging history error',
//       ];

//       // Se for um erro seguro do Baileys, não derruba a aplicação
//       if (
//         safeBaileysErrors.some((safeError) => errorMessage.includes(safeError))
//       ) {
//         this.logger.warn(
//           `🛡️ Erro seguro do Baileys capturado em ${operationName}:`,
//           {
//             sessionId,
//             operationName,
//             error: error.message,
//           },
//         );

//         // Retornar erro controlado em vez de derrubar a aplicação
//         throw new Error(`Baileys error: ${error.message}`);
//       }

//       // 🔍 Verificar se é um erro crítico do sistema
//       const criticalSystemErrors = [
//         'memory',
//         'heap',
//         'stack overflow',
//         'maximum call stack size exceeded',
//         'process out of memory',
//         'fatal error',
//         'uncaught exception',
//         'unhandled promise rejection',
//         'range error',
//         'reference error',
//         'syntax error',
//         'type error',
//         'uri error',
//         'eval error',
//         'internal error',
//         'assertion error',
//         'aggregate error',
//       ];

//       if (
//         criticalSystemErrors.some((criticalError) =>
//           errorMessage.includes(criticalError),
//         )
//       ) {
//         this.logger.error(
//           `🚨 ERRO CRÍTICO DO SISTEMA detectado em ${operationName}:`,
//           {
//             sessionId,
//             operationName,
//             error: error.message,
//             stack: error.stack,
//           },
//         );

//         // Para erros críticos do sistema, permitir que sejam propagados
//         throw error;
//       }

//       // Para outros erros, log e retornar erro controlado
//       this.logger.warn(`⚠️ Erro não crítico do Baileys em ${operationName}:`, {
//         sessionId,
//         operationName,
//         error: error.message,
//       });

//       throw new Error(`Baileys operation failed: ${error.message}`);
//     }
//   }

//   /**
//    * 🛡️ Wrapper para operações críticas com proteção contra crashes
//    */
//   private async executeWithCrashProtection<T>(
//     operation: () => Promise<T>,
//     sessionId: string,
//     operationName: string,
//     errorType: 'connection' | 'message' | 'auth' | 'unknown' = 'unknown',
//   ): Promise<T> {
//     try {
//       return await operation();
//     } catch (error) {
//       this.recordError(sessionId, error as Error, errorType);

//       // 🔧 Tratamento especial para erros de WhatsApp
//       const errorMessage = error.message?.toLowerCase() || '';
//       const isWhatsAppError =
//         errorMessage.includes('connection closed') ||
//         errorMessage.includes('stream errored') ||
//         errorMessage.includes('conflict') ||
//         errorMessage.includes('precondition required');

//       if (isWhatsAppError) {
//         this.logger.warn(`📱 Erro do WhatsApp em ${operationName}:`, {
//           sessionId,
//           operationName,
//           error: error.message,
//         });
//         // Para erros do WhatsApp, não re-throw para evitar crash do backend
//         throw new Error(`WhatsApp error: ${error.message}`);
//       }

//       // Re-throw apenas se não for um erro crítico que pode derrubar o backend
//       if (this.isCriticalError(error as Error)) {
//         this.logger.error(
//           `🚨 ERRO CRÍTICO detectado em ${operationName}:`,
//           error,
//         );
//         throw error;
//       }

//       // Para erros não críticos, log e continua
//       this.logger.warn(`⚠️ Erro não crítico em ${operationName}:`, error);
//       throw error;
//     }
//   }

//   /**
//    * 🔍 Verifica se o erro é crítico (pode derrubar o backend)
//    */
//   private isCriticalError(error: Error): boolean {
//     const criticalErrorPatterns = [
//       'ECONNRESET',
//       'ECONNREFUSED',
//       'ENOTFOUND',
//       'ETIMEDOUT',
//       'EADDRINUSE',
//       'EACCES',
//       'ENOMEM',
//       'EMFILE',
//       'ENOSPC',
//     ];

//     // 🔧 Não considerar erros de WhatsApp como críticos para o backend
//     const whatsappErrorPatterns = [
//       'stream errored',
//       'connection closed',
//       'precondition required',
//       'conflict',
//       'logged out',
//       'connection update',
//     ];

//     const errorMessage = error.message.toLowerCase();

//     // Se for um erro específico do WhatsApp, não é crítico
//     if (
//       whatsappErrorPatterns.some((pattern) => errorMessage.includes(pattern))
//     ) {
//       return false;
//     }

//     return criticalErrorPatterns.some((pattern) =>
//       errorMessage.includes(pattern.toLowerCase()),
//     );
//   }

//   /**
//    * 📊 Monitora a saúde das sessões WhatsApp
//    */
//   public getSessionHealth(sessionId?: string): any {
//     try {
//       if (sessionId) {
//         const session = this.sessions.get(sessionId);
//         const errorHistory = this.errorHistory.get(sessionId) || [];
//         const errorCount = this.errorCounters.get(sessionId) || 0;

//         return {
//           sessionId,
//           status: session?.status || 'NOT_FOUND',
//           errorCount,
//           recentErrors: errorHistory.slice(-5), // Últimos 5 erros
//           lastError: errorHistory[errorHistory.length - 1] || null,
//           isHealthy: errorCount < this.MAX_ERRORS_PER_SESSION,
//         };
//       }

//       // Retorna saúde de todas as sessões
//       const allSessions = Array.from(this.sessions.keys()).map((id) =>
//         this.getSessionHealth(id),
//       );
//       const totalErrors = Array.from(this.errorCounters.values()).reduce(
//         (sum, count) => sum + count,
//         0,
//       );

//       return {
//         totalSessions: this.sessions.size,
//         totalErrors,
//         sessions: allSessions,
//         overallHealth:
//           totalErrors < this.sessions.size * this.MAX_ERRORS_PER_SESSION,
//       };
//     } catch (error) {
//       this.logger.error('❌ Erro ao obter saúde das sessões:', error);
//       return { error: error.message };
//     }
//   }

//   /**
//    * 🔍 Encontra uma sessão ativa para um número de telefone específico
//    */
//   private async findActiveSessionForPhone(phoneNumber: string): Promise<any> {
//     try {
//       const activeSession = await this.prisma.whatsappSession.findFirst({
//         where: {
//           phoneNumber,
//           isActive: true,
//           status: { in: ['CONNECTED', 'CONNECTING'] },
//         },
//         orderBy: { createdAt: 'desc' },
//       });

//       if (activeSession && this.sessions.has(activeSession.sessionId)) {
//         return activeSession;
//       }

//       return null;
//     } catch (error) {
//       this.logger.error('❌ Erro ao buscar sessão ativa para telefone:', error);
//       return null;
//     }
//   }

//   /**
//    * 🔍 Encontra uma sessão ativa para um workspace específico
//    */
//   private async findActiveSessionForWorkspace(
//     workspaceId: string,
//   ): Promise<any> {
//     try {
//       const activeSession = await this.prisma.whatsappSession.findFirst({
//         where: {
//           credential: {
//             workspaceId: workspaceId,
//           },
//           isActive: true,
//           status: { in: ['CONNECTED', 'CONNECTING'] },
//         },
//         include: {
//           credential: {
//             select: {
//               workspaceId: true,
//               name: true,
//             },
//           },
//         },
//         orderBy: { createdAt: 'desc' },
//       });

//       if (activeSession && this.sessions.has(activeSession.sessionId)) {
//         return activeSession;
//       }

//       return null;
//     } catch (error) {
//       this.logger.error(
//         '❌ Erro ao buscar sessão ativa para workspace:',
//         error,
//       );
//       return null;
//     }
//   }

//   /**
//    * 📊 Verifica o status de uma sessão específica
//    */
//   public async getSessionStatus(
//     sessionId: string,
//     credentialId: string,
//   ): Promise<any> {
//     try {
//       const session = await this.prisma.whatsappSession.findFirst({
//         where: { sessionId, credentialId },
//         include: {
//           credential: {
//             select: {
//               workspaceId: true,
//               name: true,
//             },
//           },
//         },
//       });

//       if (!session) {
//         return {
//           success: false,
//           error: 'Sessão não encontrada',
//           sessionId,
//           credentialId,
//         };
//       }

//       const activeSession = this.sessions.get(sessionId);
//       const isConnected =
//         activeSession?.socket && activeSession.status === 'CONNECTED';
//       const isConnecting = activeSession?.status === 'CONNECTING';
//       const hasQrCode = activeSession?.qrCode;

//       // Verificar se há outras sessões ativas no workspace (apenas para informação)
//       const otherActiveSessions = session.credential?.workspaceId
//         ? await this.findActiveSessionForWorkspace(
//           session.credential.workspaceId,
//         )
//         : null;

//       // 🔧 Determinar o status de exibição para o frontend
//       let displayStatus = 'DISCONNECTED';
//       let displayMessage = 'Sessão desconectada';
//       let canActivate = false;
//       let canDeactivate = false;
//       let statusColor = 'red';

//       if (session.isActive) {
//         canDeactivate = true;
//         if (activeSession?.socket && activeSession.status === 'CONNECTED') {
//           displayStatus = 'CONNECTED';
//           displayMessage = 'WhatsApp conectado';
//           statusColor = 'green';
//         } else if (activeSession?.status === 'CONNECTING') {
//           displayStatus = 'CONNECTING';
//           displayMessage = 'Conectando...';
//           statusColor = 'yellow';
//         } else if (activeSession?.qrCode) {
//           displayStatus = 'QR_READY';
//           displayMessage = 'QR Code disponível';
//           statusColor = 'blue';
//         } else {
//           displayStatus = 'INACTIVE';
//           displayMessage = 'Sessão inativa';
//           statusColor = 'orange';
//           canActivate = true;
//         }
//       } else {
//         displayStatus = 'INACTIVE';
//         displayMessage = 'Sessão inativa';
//         statusColor = 'red';
//         canActivate = true;
//       }

//       return {
//         success: true,
//         session: {
//           sessionId: session.sessionId,
//           name: session.name,
//           status: session.status,
//           isActive: session.isActive, // 🔧 Status do banco de dados
//           phoneNumber: session.phoneNumber,
//           createdAt: session.createdAt,
//           updatedAt: session.updatedAt,
//           workspaceId: session.credential?.workspaceId,
//           credentialName: session.credential?.name,
//         },
//         connection: {
//           isConnected,
//           isConnecting,
//           hasQrCode,
//           socketExists: !!activeSession?.socket,
//           status: activeSession?.status || 'UNKNOWN',
//         },
//         // 🔧 Informações para o frontend
//         display: {
//           status: displayStatus,
//           message: displayMessage,
//           color: statusColor,
//           canActivate,
//           canDeactivate,
//         },
//         workspace: {
//           workspaceId: session.credential?.workspaceId,
//           hasOtherActiveSessions: !!otherActiveSessions,
//           otherActiveSessionCount: otherActiveSessions ? 1 : 0,
//         },
//         timestamp: new Date().toISOString(),
//       };
//     } catch (error) {
//       this.logger.error('❌ Erro ao verificar status da sessão:', error);
//       return {
//         success: false,
//         error: error.message,
//         sessionId,
//         credentialId,
//         timestamp: new Date().toISOString(),
//       };
//     }
//   }

//   /**
//    * 🧹 Limpa sessões problemáticas automaticamente
//    */
//   private async cleanupProblematicSessions(): Promise<void> {
//     // 🔧 Método desabilitado para evitar problemas
//     this.logger.log('🧹 Limpeza de sessões problemáticas desabilitada');
//   }

//   constructor(
//     private prisma: PrismaService,
//     private readonly dialogRepository: GenericRepositoryMethod<Dialog>,
//     private readonly threadRepository: GenericRepositoryMethod<Thread>,
//     private readonly contactService: ContactService,
//     private readonly dialogService: DialogService,
//     private readonly threadService: ThreadService,
//     private readonly threadMemberService: ThreadMemberService,
//     private readonly agnoAgentService: AgnoAgentService,
//   ) { }

//   /**
//    * Executa uma operação com retry automático
//    */
//   private async executeWithRetry<T>(
//     operation: () => Promise<T>,
//     operationName: string,
//     sessionId?: string,
//   ): Promise<T> {
//     let lastError: Error | null = null;

//     for (let attempt = 0; attempt <= this.retryConfig.maxRetries; attempt++) {
//       try {
//         return await operation();
//       } catch (error) {
//         lastError = error;

//         // Se for o último attempt, não tentar novamente
//         if (attempt === this.retryConfig.maxRetries) {
//           break;
//         }

//         // Verificar se o erro é recuperável
//         if (!this.isRecoverableError(error)) {
//           this.logger.warn(
//             `🚫 Erro não recuperável em ${operationName}, não tentando novamente`,
//             {
//               sessionId,
//               error: error.message,
//               attempt: attempt + 1,
//             },
//           );
//           break;
//         }

//         // Calcular delay com backoff exponencial
//         const delay = Math.min(
//           this.retryConfig.baseDelay *
//           Math.pow(this.retryConfig.backoffMultiplier, attempt),
//           this.retryConfig.maxDelay,
//         );

//         this.logger.warn(
//           `🔄 Tentativa ${attempt + 1} falhou para ${operationName}, tentando novamente em ${delay}ms`,
//           {
//             sessionId,
//             error: error.message,
//             nextAttempt: attempt + 2,
//             delay,
//           },
//         );

//         await this.sleep(delay);
//       }
//     }

//     if (lastError) {
//       throw lastError;
//     }

//     throw new Error(
//       `Operação ${operationName} falhou após ${this.retryConfig.maxRetries + 1} tentativas`,
//     );
//   }

//   /**
//    * Verifica se um erro é recuperável (pode ser tentado novamente)
//    */
//   private isRecoverableError(error: any): boolean {
//     const errorMessage = error?.message || error?.toString() || '';

//     // Erros não recuperáveis
//     const nonRecoverableErrors = [
//       'loggedOut',
//       'connectionClosed',
//       'Bad MAC',
//       'No matching sessions found',
//       'Session not found',
//       'Invalid session',
//       'Unauthorized',
//       'Forbidden',
//     ];

//     return !nonRecoverableErrors.some((nonRecoverable) =>
//       errorMessage.toLowerCase().includes(nonRecoverable.toLowerCase()),
//     );
//   }

//   /**
//    * Sleep utility
//    */
//   private sleep(ms: number): Promise<void> {
//     return new Promise((resolve) => setTimeout(resolve, ms));
//   }

//   /**
//    * Incrementa contador de erros para uma sessão
//    */
//   private incrementErrorCount(sessionId: string): number {
//     const currentCount = this.errorCounters.get(sessionId) || 0;
//     const newCount = currentCount + 1;
//     this.errorCounters.set(sessionId, newCount);
//     return newCount;
//   }

//   /**
//    * Reseta contador de erros para uma sessão
//    */
//   private resetErrorCount(sessionId: string): void {
//     this.errorCounters.delete(sessionId);
//   }

//   /**
//    * Trata erros de forma segura sem derrubar a aplicação
//    */
//   private async handleErrorSafely(
//     error: any,
//     context: string,
//     sessionId?: string,
//     operation?: () => Promise<any>,
//   ): Promise<any> {
//     const errorMessage =
//       error?.message || error?.toString() || 'Erro desconhecido';

//     // Incrementar contador de erros
//     if (sessionId) {
//       const errorCount = this.incrementErrorCount(sessionId);

//       this.logger.error(`🚨 Erro em ${context}`, {
//         sessionId,
//         errorMessage,
//         errorCount,
//         maxErrors: this.MAX_ERRORS_PER_SESSION,
//         timestamp: new Date().toISOString(),
//         stack: error?.stack,
//       });
//     } else {
//       this.logger.error(`🚨 Erro em ${context}`, {
//         errorMessage,
//         timestamp: new Date().toISOString(),
//         stack: error?.stack,
//       });
//     }

//     // Se foi fornecido uma operação de fallback, executá-la
//     if (operation) {
//       try {
//         return await operation();
//       } catch (fallbackError) {
//         this.logger.error(
//           `❌ Operação de fallback também falhou em ${context}`,
//           {
//             sessionId,
//             originalError: errorMessage,
//             fallbackError: fallbackError.message,
//           },
//         );
//       }
//     }

//     return null;
//   }

//   async onModuleInit(): Promise<void> {
//     try {
//       // 🛡️ Iniciar monitor de saúde das sessões
//       this.startSessionHealthMonitor();
//       this.logger.log('🛡️ Monitor de saúde das sessões WhatsApp ativado');

//       // Limpar cache periodicamente
//       this.startCacheCleanup();

//       // Iniciar limpeza automática de sessões problemáticas
//       // this.startAutoCleanup(); // 🔧 Temporariamente desabilitado para debug

//       // Restaurar sessões ativas ao iniciar a aplicação
//       const activeSessions = await this.prisma.whatsappSession.findMany({
//         where: { isActive: true },
//         select: { sessionId: true, credentialId: true },
//       });

//       this.logger.log(
//         `🔄 Iniciando restauração de ${activeSessions.length} sessões ativas`,
//       );

//       // 🔍 Debug: Verificar sessões ativas encontradas
//       console.log(
//         '🔍 Debug - Sessões ativas encontradas no onModuleInit:',
//         activeSessions,
//       );

//       for (const session of activeSessions) {
//         const alreadyInitialized = this.sessions.has(session.sessionId);
//         console.log(`🔍 Debug - Verificando sessão ${session.sessionId}:`, {
//           alreadyInitialized,
//           sessionId: session.sessionId,
//           credentialId: session.credentialId,
//         });

//         if (!alreadyInitialized) {
//           try {
//             if (!session.credentialId) {
//               throw new BadRequestException('Integração não encontrada');
//             }

//             this.logger.log(`🔄 Restaurando sessão ${session.sessionId}`);
//             await this.initializeWhatsAppConnection(
//               session.sessionId,
//               session.credentialId,
//             );
//             this.logger.log(
//               `✅ Sessão ${session.sessionId} restaurada com sucesso`,
//             );
//           } catch (error) {
//             this.logger.error(
//               `❌ Falha ao restaurar sessão ${session.sessionId}: ${error?.message}`,
//             );
//           }
//         } else {
//           console.log(
//             `✅ Sessão ${session.sessionId} já está inicializada em memória`,
//           );
//         }
//       }

//       this.logger.log('✅ Inicialização do WhatsApp Service concluída');
//     } catch (error) {
//       this.logger.error(
//         '❌ Erro crítico na inicialização do WhatsApp Service:',
//         error.message,
//       );
//       // Não deixar o erro derrubar o backend
//       this.logger.warn(
//         '⚠️ Continuando execução do backend mesmo com erro no WhatsApp',
//       );
//     }
//   }

//   /**
//    * 🔄 Inicia o processo de limpeza automática
//    */
//   private startAutoCleanup(): void {
//     // 🔧 Limpeza automática desabilitada para evitar problemas
//     this.logger.log('🧹 Limpeza automática de sessões desabilitada');
//   }

//   async getAllSessions(credentialId: string, userId?: string) {
//     try {
//       console.log(
//         '🔄 getAllSessions chamado para credentialId:',
//         credentialId,
//       );
//       console.log('🔄 User ID:', userId);

//       // Verificar se a integração existe e se o usuário tem permissão
//       const credential = await this.prisma.credential.findUnique({
//         where: { id: credentialId },
//         include: {
//           workspace: true,
//         },
//       });

//       if (!credential) {
//         console.log('❌ Service: Integração não encontrada:', credentialId);
//         throw new Error(`Integração não encontrada: ${credentialId}`);
//       }

//       console.log('✅ Service: Integração encontrada:', credential.name);

//       // Verificar se o usuário tem permissão para acessar esta integração
//       if (userId && credential.workspaceId) {
//         const workspaceMember = await this.prisma.workspaceMember.findFirst({
//           where: {
//             profileId: userId,
//             workspaceId: credential.workspaceId,
//             status: 'ACTIVE',
//           },
//         });

//         const isMember = !!workspaceMember;
//         console.log('🔍 Service: Usuário é membro do workspace:', isMember);

//         if (!isMember) {
//           console.log(
//             '❌ Service: Usuário não tem permissão para acessar esta integração',
//           );
//           throw new ForbiddenException(
//             'Você não tem permissão para acessar esta integração',
//           );
//         }
//       }

//       // Verificar se o credentialId está correto
//       console.log(
//         '🔍 Verificando sessões para credentialId específico:',
//         credentialId,
//       );

//       const sessions = await this.prisma.whatsappSession.findMany({
//         where: { credentialId },
//         select: {
//           id: true,
//           sessionId: true,
//           name: true,
//           status: true,
//           phoneNumber: true,
//           isActive: true,
//           createdAt: true,
//           updatedAt: true,
//         },
//         orderBy: { createdAt: 'desc' },
//       });

//       console.log(
//         '✅ getAllSessions retornou',
//         sessions.length,
//         'sessões para credentialId',
//         credentialId,
//         ':',
//         sessions.map((s) => ({
//           sessionId: s.sessionId,
//           name: s.name,
//           status: s.status,
//         })),
//       );

//       return sessions;
//     } catch (error) {
//       console.error('❌ Service: Erro em getAllSessions:', error);
//       console.error('❌ Service: Stack trace:', error.stack);
//       throw error;
//     }
//   }

//   async createSession(
//     credentialId: string,
//     name: string,
//     userId?: string,
//   ): Promise<any> {
//     try {
//       console.log('🔄 Service: Criando nova sessão WhatsApp');
//       console.log('🔄 Service: CredentialId:', credentialId);
//       console.log('🔄 Service: Nome:', name);
//       console.log('🔄 Service: UserId:', userId);

//       // Verificar se a integração existe
//       const credential = await this.prisma.credential.findUnique({
//         where: { id: credentialId },
//         include: {
//           workspace: true,
//         },
//       });

//       if (!credential) {
//         console.log('❌ Service: Integração não encontrada:', credentialId);
//         throw new Error(`Integração não encontrada: ${credentialId}`);
//       }

//       console.log('✅ Service: Integração encontrada:', credential.name);
//       console.log(
//         '🔍 Service: Workspace da integração:',
//         credential.workspace?.name,
//       );

//       // Verificar se o usuário tem permissão para acessar esta integração
//       if (userId && credential.workspaceId) {
//         const workspaceMember = await this.prisma.workspaceMember.findFirst({
//           where: {
//             profileId: userId,
//             workspaceId: credential.workspaceId,
//             status: 'ACTIVE',
//           },
//         });

//         const isMember = !!workspaceMember;
//         console.log('🔍 Service: Usuário é membro do workspace:', isMember);

//         if (!isMember) {
//           console.log(
//             '❌ Service: Usuário não tem permissão para acessar esta integração',
//           );
//           throw new ForbiddenException(
//             'Você não tem permissão para acessar esta integração',
//           );
//         }
//       }

//       // Gerar sessionId único
//       const sessionId = uuidv4();

//       console.log(
//         '🔄 Service: Criando sessão no banco com credentialId:',
//         credentialId,
//       );

//       // Criar sessão no banco com isActive = false por padrão
//       const session = await this.prisma.whatsappSession.create({
//         data: {
//           sessionId,
//           name,
//           credentialId,
//           status: 'DISCONNECTED',
//           isActive: false, // Sessão inativa por padrão
//           qrCode: null,
//           phoneNumber: null,
//           credentialsWaha: undefined,
//         },
//       });

//       console.log('✅ Service: Sessão criada com sucesso no banco');
//       console.log('✅ Service: SessionId:', session.sessionId);
//       console.log('✅ Service: CredentialId salvo:', session.credentialId);

//       // Inicializar conexão WhatsApp e ativar automaticamente
//       await this.initializeWhatsAppConnection(sessionId, credentialId);

//       // Ativar a sessão automaticamente após criar
//       await this.prisma.whatsappSession.update({
//         where: { id: session.id },
//         data: { isActive: true },
//       });

//       return {
//         sessionId: session.sessionId,
//         name: session.name,
//         status: session.status,
//         isActive: true, // Sessão ativada automaticamente
//         message:
//           'Sessão criada e ativada com sucesso. QR Code disponível para conexão.',
//       };
//     } catch (error) {
//       console.error('❌ Service: Erro ao criar sessão:', error);
//       throw new Error(`Erro ao criar sessão: ${error.message}`);
//     }
//   }

//   async getSessionDetails(credentialId: string, sessionId: string) {
//     const session = await this.prisma.whatsappSession.findFirst({
//       where: { sessionId, credentialId },
//       include: {
//         credential: {
//           select: {
//             workspaceId: true,
//             name: true,
//           },
//         },
//       },
//     });

//     if (!session) {
//       throw new NotFoundException('Sessão não encontrada');
//     }

//     const activeSession = this.sessions.get(sessionId);

//     // 🔧 Determinar o status de exibição para o frontend
//     let displayStatus = 'DISCONNECTED';
//     let displayMessage = 'Sessão desconectada';
//     let canActivate = false;
//     let statusColor = 'red';

//     if (session.isActive) {
//       if (activeSession?.socket && activeSession.status === 'CONNECTED') {
//         displayStatus = 'CONNECTED';
//         displayMessage = 'WhatsApp conectado';
//         statusColor = 'green';
//       } else if (activeSession?.status === 'CONNECTING') {
//         displayStatus = 'CONNECTING';
//         displayMessage = 'Conectando...';
//         statusColor = 'yellow';
//       } else if (activeSession?.qrCode) {
//         displayStatus = 'QR_READY';
//         displayMessage = 'QR Code disponível';
//         statusColor = 'blue';
//       } else {
//         displayStatus = 'INACTIVE';
//         displayMessage = 'Sessão inativa';
//         statusColor = 'orange';
//         canActivate = true;
//       }
//     } else {
//       displayStatus = 'INACTIVE';
//       displayMessage = 'Sessão inativa';
//       statusColor = 'red';
//       canActivate = true;
//     }

//     return {
//       ...session,
//       // 🔧 Manter o isActive do banco de dados, não sobrescrever
//       isActive: session.isActive,
//       // 🔧 Adicionar informações sobre a conexão em memória
//       isConnected: !!activeSession?.socket,
//       isConnecting: activeSession?.status === 'CONNECTING',
//       connectionStatus: activeSession?.status || 'DISCONNECTED',
//       // 🔧 Informações para o frontend
//       displayStatus,
//       displayMessage,
//       canActivate,
//       statusColor,
//       qrCode: activeSession?.qrCode,
//     };
//   }

//   async deleteSession(credentialId: string, sessionId: string) {
//     const session = await this.prisma.whatsappSession.findFirst({
//       where: { sessionId, credentialId },
//     });

//     if (!session) {
//       throw new NotFoundException('Sessão não encontrada');
//     }

//     // Desconectar sessão ativa se existir
//     const activeSession = this.sessions.get(sessionId);
//     if (activeSession) {
//       try {
//         await activeSession.socket.logout();
//       } catch (error) {
//         this.logger.warn(
//           `Erro ao desconectar sessão ${sessionId}: ${error.message}`,
//         );
//       }
//       this.sessions.delete(sessionId);
//     }

//     // Remover do banco
//     await this.prisma.whatsappSession.delete({
//       where: { id: session.id },
//     });

//     return { message: 'Sessão deletada com sucesso' };
//   }

//   async getQrCode(credentialId: string, sessionId: string) {
//     console.log('🔄 getQrCode chamado:', { sessionId, credentialId });

//     const session = await this.prisma.whatsappSession.findFirst({
//       where: { sessionId, credentialId },
//     });

//     if (!session) {
//       console.log('❌ Sessão não encontrada no banco:', sessionId);
//       throw new NotFoundException('Sessão não encontrada');
//     }

//     console.log('✅ Sessão encontrada no banco:', {
//       sessionId,
//       status: session.status,
//       isActive: session.isActive,
//       hasQrCodeInDB: !!session.qrCode,
//     });

//     const activeSession = this.sessions.get(sessionId);

//     if (!activeSession) {
//       console.log('❌ Sessão não está em memória:', sessionId);
//       console.log('📋 Sessões em memória:', Array.from(this.sessions.keys()));

//       // Verificar se a sessão está ativa no banco mas não em memória
//       if (session.isActive) {
//         console.log(
//           '🔄 Sessão está ativa no banco mas não em memória, reinicializando...',
//         );
//         try {
//           await this.initializeWhatsAppConnection(sessionId, credentialId);
//           const newActiveSession = this.sessions.get(sessionId);
//           if (newActiveSession && newActiveSession.qrCode) {
//             console.log('✅ Sessão reinicializada com sucesso');
//             return {
//               qrCode: newActiveSession.qrCode,
//               status: newActiveSession.status,
//             };
//           }
//         } catch (error) {
//           console.error('❌ Erro ao reinicializar sessão:', error);
//         }
//       }

//       throw new BadRequestException(
//         'Sessão não está ativa. Ative a sessão primeiro.',
//       );
//     }

//     console.log('✅ Sessão ativa encontrada em memória:', {
//       sessionId,
//       status: activeSession.status,
//       hasQrCode: !!activeSession.qrCode,
//     });

//     if (!activeSession.qrCode) {
//       console.log('⚠️ QR Code não disponível em memória:', {
//         sessionId,
//         status: activeSession.status,
//         hasQrCodeInDB: !!session.qrCode,
//       });

//       // Se a sessão está conectada, retornar status apropriado
//       if (activeSession.status === 'CONNECTED') {
//         console.log('✅ Sessão conectada - QR Code não necessário');
//         return {
//           qrCode: null,
//           status: 'CONNECTED',
//           message: 'Sessão já está conectada. QR Code não necessário.',
//         };
//       }

//       // Se há QR code no banco mas não em memória, usar o do banco
//       if (session.qrCode) {
//         console.log('📱 Usando QR Code do banco de dados');
//         return {
//           qrCode: session.qrCode,
//           status: activeSession.status,
//         };
//       }

//       throw new BadRequestException(
//         'QR Code não disponível. Verifique o status da sessão.',
//       );
//     }

//     console.log('✅ Retornando QR Code da memória');
//     return {
//       qrCode: activeSession.qrCode,
//       status: activeSession.status,
//     };
//   }

//   async requestPairingCode(
//     credentialId: string,
//     sessionId: string,
//     pairingCodeDto: PairingCodeDto,
//   ) {
//     const { phoneNumber } = pairingCodeDto;

//     const session = await this.prisma.whatsappSession.findFirst({
//       where: { sessionId, credentialId },
//     });

//     if (!session) {
//       throw new NotFoundException('Sessão não encontrada');
//     }

//     const activeSession = this.sessions.get(sessionId);

//     if (!activeSession) {
//       throw new BadRequestException('Sessão não está ativa');
//     }

//     try {
//       const code = await activeSession.socket.requestPairingCode(phoneNumber);

//       // Atualizar status no banco
//       await this.prisma.whatsappSession.update({
//         where: { id: session.id },
//         data: {
//           status: 'PAIRING',
//           phoneNumber: phoneNumber,
//         },
//       });

//       return {
//         pairingCode: code,
//         phoneNumber,
//         message: 'Código de pareamento gerado com sucesso',
//       };
//     } catch (error) {
//       this.logger.error(`Erro ao gerar código de pareamento: ${error.message}`);
//       throw new BadRequestException('Erro ao gerar código de pareamento');
//     }
//   }

//   async sendMessage(
//     credentialId: string,
//     sessionId: string,
//     sendMessageDto: SendMessageDto,
//   ): Promise<any> {
//     const { to, message } = sendMessageDto;

//     console.log('📤 WhatsappService - Enviando mensagem:', {
//       sessionId,
//       to,
//       message: message.substring(0, 50) + (message.length > 50 ? '...' : ''),
//     });

//     // Verifica se a sessão existe e está ativa
//     const session = await this.prisma.whatsappSession.findFirst({
//       where: { sessionId, credentialId },
//       include: {
//         credential: {
//           include: {
//             workspace: true,
//           },
//         },
//       },
//     });

//     if (!session) {
//       console.error('❌ Sessão não encontrada:', sessionId);
//       throw new NotFoundException('Sessão não encontrada');
//     }

//     // Verificar se a sessão está ativa
//     const active = this.sessions.get(sessionId);

//     // 🔍 Debug: Verificar status das sessões em memória
//     console.log('🔍 Debug - Status das sessões em memória:', {
//       sessionId,
//       active: !!active,
//       activeSocket: !!active?.socket,
//       activeStatus: active?.status,
//       totalSessionsInMemory: this.sessions.size,
//       sessionsInMemory: Array.from(this.sessions.keys()),
//       errorCount: this.errorCounters.get(sessionId) || 0,
//       maxErrors: this.MAX_ERRORS_PER_SESSION,
//     });

//     // 🛡️ Verificar se a sessão está realmente conectada
//     if (!active?.socket || active?.status !== 'CONNECTED') {
//       console.log('⚠️ Sessão não está totalmente conectada:', {
//         sessionId,
//         hasSocket: !!active?.socket,
//         status: active?.status,
//         expectedStatus: 'CONNECTED',
//       });

//       if (active?.status === 'CONNECTING') {
//         console.log('🔄 Sessão está conectando, aguardando...');
//         // Aguardar um pouco para ver se a conexão é estabelecida
//         await new Promise((resolve) => setTimeout(resolve, 2000));

//         // Verificar novamente após aguardar
//         const updatedActive = this.sessions.get(sessionId);
//         if (updatedActive?.status !== 'CONNECTED') {
//           throw new BadRequestException(
//             'Sessão ainda está conectando. Tente novamente em alguns segundos.',
//           );
//         }
//       } else {
//         throw new BadRequestException(
//           'Sessão não está conectada. Status: ' + (active?.status || 'UNKNOWN'),
//         );
//       }
//     }

//     if (!active?.socket) {
//       console.log('⚠️ Sessão não está em memória, tentando inicializar...');

//       // Tentar inicializar a sessão se ela não estiver em memória
//       try {
//         await this.initializeWhatsAppConnection(sessionId, credentialId);
//         const newActive = this.sessions.get(sessionId);

//         if (newActive?.socket) {
//           console.log('✅ Sessão inicializada com sucesso');
//         } else {
//           console.error('❌ Falha ao inicializar sessão');
//           throw new BadRequestException('Sessão não está conectada');
//         }
//       } catch (error) {
//         console.error('❌ Erro ao inicializar sessão:', error.message);
//         throw new BadRequestException('Sessão não está conectada');
//       }
//     }

//     // Verificar novamente se a sessão está ativa após tentativa de inicialização
//     const finalActive = this.sessions.get(sessionId);
//     if (!finalActive?.socket) {
//       console.error('❌ Sessão não está conectada:', sessionId);
//       throw new BadRequestException('Sessão não está conectada');
//     }

//     try {
//       const jid = `${to}@s.whatsapp.net`;
//       console.log('📱 Enviando para JID:', jid);

//       // 🛡️ Verificar se a conexão está realmente ativa antes de enviar
//       if (!finalActive.socket.user || !finalActive.socket.user.id) {
//         console.log(
//           '⚠️ Socket não tem usuário autenticado, tentando reconectar...',
//         );
//         throw new BadRequestException(
//           'Conexão WhatsApp não está autenticada. Tente reconectar a sessão.',
//         );
//       }

//       // 🔍 Verificar se o socket está realmente conectado
//       if (finalActive.socket.ws?.readyState !== 1) {
//         // 1 = WebSocket.OPEN
//         console.log(
//           '⚠️ WebSocket não está aberto, status:',
//           finalActive.socket.ws?.readyState,
//         );
//         console.log('🔄 Tentando reconexão automática...');

//         try {
//           await this.reconnectSession(sessionId, credentialId);
//           // Tentar enviar novamente após reconexão
//           const reconnectedSession = this.sessions.get(sessionId);
//           if (reconnectedSession?.socket) {
//             const result = await reconnectedSession.socket.sendMessage(jid, {
//               text: message,
//             });
//             console.log('✅ Mensagem enviada com sucesso após reconexão:', {
//               messageId: result?.key?.id,
//               to,
//               sessionId,
//             });
//             return result;
//           }
//         } catch (reconnectError) {
//           console.error('❌ Falha na reconexão automática:', reconnectError);
//           throw new BadRequestException(
//             'Conexão WhatsApp perdida e falha na reconexão. Tente reconectar manualmente.',
//           );
//         }
//       }

//       // ⏳ Aguardar conexão estar completamente pronta antes de enviar
//       try {
//         await this.waitForConnectionReady(sessionId, 10000); // 10 segundos de timeout
//       } catch (timeoutError) {
//         console.error(
//           '❌ Timeout aguardando conexão ficar pronta:',
//           timeoutError,
//         );
//         throw new BadRequestException(
//           'Conexão WhatsApp não está pronta. Tente novamente em alguns segundos.',
//         );
//       }

//       const result = await finalActive.socket.sendMessage(jid, {
//         text: message,
//       });

//       console.log('✅ Mensagem enviada com sucesso:', {
//         messageId: result?.key?.id,
//         to,
//         sessionId,
//       });

//       // Buscar ou criar thread para o contato
//       if (session.credential?.workspaceId) {
//         const contact = await this.prisma.contact.findFirst({
//           where: {
//             phone: to,
//             workspaceId: session.credential.workspaceId,
//           },
//           orderBy: {
//             createdAt: 'desc',
//           },
//         });

//         if (contact) {
//           // Buscar thread existente ou criar nova
//           let thread = await this.findThreadByContactAndApp(contact.id);

//           if (!thread) {
//             console.log('📋 Criando nova thread para contato', {
//               contactId: contact.id,
//               sessionId,
//             });
//             thread = await this.createThreadForContact(contact);
//           }

//           // Criar dialog da mensagem enviada
//           const dialog = await this.prisma.dialog.create({
//             data: {
//               threadId: thread.id,
//               sessionId: sessionId,
//               sender: {
//                 entity: 'USER',
//                 identifier: 'Você',
//                 app: 'WHATSAPP_WEB',
//               },
//               destination: {
//                 entity: 'CONTACT',
//                 identifier: to,
//                 app: 'WHATSAPP_WEB',
//               },
//               content: {
//                 type: 'TEXT',
//                 text: message,
//                 payload: { text: message },
//               },
//               metadata: {
//                 messageId: (result as any)?.key?.id || Date.now().toString(),
//                 fromMe: true,
//                 remoteJid: jid,
//                 originalTimestamp: Date.now(),
//                 pushName: 'Você',
//                 messageStubType: undefined,
//                 messageStubParameters: undefined,
//                 verifiedBizName: undefined,
//               },
//               timestamp: new Date(),
//             },
//           });

//           console.log('✅ Dialog criado com sucesso', {
//             dialogId: dialog.id,
//             threadId: thread.id,
//             messageId: (result as any)?.key?.id,
//           });
//         }
//       }

//       return {
//         success: true,
//         messageId: (result as any)?.key?.id || 'unknown',
//         to,
//         message,
//         timestamp: new Date(),
//       };
//     } catch (error) {
//       console.error('❌ Erro ao enviar mensagem:', error);

//       // 🛡️ Verificar se é um erro de conexão fechada ou conflito
//       const errorMessage = error?.message?.toLowerCase() || '';
//       const isConnectionError =
//         errorMessage.includes('connection closed') ||
//         errorMessage.includes('precondition required') ||
//         errorMessage.includes('stream errored');

//       // 🔍 Verificar se é um conflito de sessões
//       const isConflictError =
//         errorMessage.includes('conflict') ||
//         errorMessage.includes('replaced') ||
//         (error?.output?.payload?.message?.toLowerCase() || '').includes(
//           'conflict',
//         );

//       if (isConflictError) {
//         console.log('🛡️ Conflito de sessões detectado, resolvendo...');

//         try {
//           // Resolver conflito de sessões
//           await this.handleSessionConflict(sessionId, credentialId);

//           // Tentar reconectar após resolver conflito
//           await this.reconnectSession(sessionId, credentialId);

//           // Tentar enviar novamente
//           const reconnectedSession = this.sessions.get(sessionId);
//           if (reconnectedSession?.socket) {
//             const jid = `${to}@s.whatsapp.net`;
//             const result = await reconnectedSession.socket.sendMessage(jid, {
//               text: message,
//             });

//             console.log(
//               '✅ Mensagem enviada com sucesso após resolver conflito:',
//               {
//                 messageId: result?.key?.id,
//                 to,
//                 sessionId,
//               },
//             );

//             return result;
//           }
//         } catch (conflictError) {
//           console.error(
//             '❌ Falha ao resolver conflito de sessões:',
//             conflictError,
//           );
//           throw new BadRequestException(
//             'Conflito de sessões detectado. Tente reconectar manualmente.',
//           );
//         }
//       } else if (isConnectionError) {
//         console.log(
//           '🔄 Erro de conexão detectado, tentando reconexão automática...',
//         );

//         try {
//           await this.reconnectSession(sessionId, credentialId);

//           // Tentar enviar novamente após reconexão
//           const reconnectedSession = this.sessions.get(sessionId);
//           if (reconnectedSession?.socket) {
//             const jid = `${to}@s.whatsapp.net`;
//             const result = await reconnectedSession.socket.sendMessage(jid, {
//               text: message,
//             });

//             console.log(
//               '✅ Mensagem enviada com sucesso após reconexão automática:',
//               {
//                 messageId: result?.key?.id,
//                 to,
//                 sessionId,
//               },
//             );

//             return result;
//           }
//         } catch (reconnectError) {
//           console.error('❌ Falha na reconexão automática:', reconnectError);
//           throw new BadRequestException(
//             'Conexão WhatsApp perdida. Tente reconectar a sessão manualmente.',
//           );
//         }
//       }

//       throw new BadRequestException(
//         `Erro ao enviar mensagem: ${error?.message || error}`,
//       );
//     }
//   }

//   /**
//    * Processa thread e dialog após envio bem-sucedido da mensagem
//    */
//   private async processMessageAfterSend(
//     session: any,
//     to: string,
//     message: string,
//     result: any,
//     sessionId: string,
//   ): Promise<void> {
//     try {
//       if (!session.credential?.workspaceId) {
//         this.logger.warn('⚠️ Workspace não encontrado para criar dialog', {
//           sessionId,
//         });
//         return;
//       }

//       const contact = await this.prisma.contact.findFirst({
//         where: {
//           phone: to,
//           workspaceId: session.credential.workspaceId,
//         },
//         orderBy: {
//           createdAt: 'desc',
//         },
//       });

//       if (!contact) {
//         this.logger.warn('⚠️ Contato não encontrado para criar dialog', {
//           to,
//           sessionId,
//         });
//         return;
//       }

//       // Buscar thread existente ou criar nova
//       let thread = await this.findThreadByContactAndApp(contact.id);

//       if (!thread) {
//         this.logger.log('📋 Criando nova thread para contato', {
//           contactId: contact.id,
//           sessionId,
//         });
//         thread = await this.createThreadForContact(contact);
//       }

//       // Criar dialog da mensagem enviada
//       const jid = `${to}@s.whatsapp.net`;
//       const dialog = await this.prisma.dialog.create({
//         data: {
//           threadId: thread.id,
//           sessionId: sessionId,
//           sender: {
//             entity: 'USER',
//             identifier: 'Você',
//             app: 'WHATSAPP_WEB',
//           },
//           destination: {
//             entity: 'CONTACT',
//             identifier: to,
//             app: 'WHATSAPP_WEB',
//           },
//           content: {
//             type: 'TEXT',
//             text: message,
//             payload: { text: message },
//           },
//           metadata: {
//             messageId: (result as any)?.key?.id || Date.now().toString(),
//             fromMe: true,
//             remoteJid: jid,
//             originalTimestamp: Date.now(),
//             pushName: 'Você',
//             messageStubType: undefined,
//             messageStubParameters: undefined,
//             verifiedBizName: undefined,
//           },
//           timestamp: new Date(),
//         },
//       });

//       this.logger.log('✅ Dialog criado com sucesso', {
//         dialogId: dialog.id,
//         sessionId,
//       });
//     } catch (error) {
//       this.logger.error('❌ Erro ao processar mensagem após envio', {
//         sessionId,
//         error: error.message,
//       });
//     }
//   }

//   /**
//    * Cria resposta de fallback quando o envio falha
//    */
//   private async createFallbackResponse(
//     to: string,
//     message: string,
//   ): Promise<any> {
//     this.logger.warn('🔄 Criando resposta de fallback', { to });

//     return {
//       success: false,
//       messageId: 'fallback-' + Date.now(),
//       to,
//       message,
//       timestamp: new Date(),
//       error: 'Mensagem não enviada - sessão indisponível',
//     };
//   }

//   private async initializeWhatsAppConnection(
//     sessionId: string,
//     credentialId: string,
//   ) {
//     try {
//       // 🔧 Verificar e resolver conflitos de sessão antes de inicializar

//       const { state, saveCreds } = await this.executeWithRetry(
//         () => useMultiFileAuthState(sessionId, this.prisma),
//         'inicializar estado de autenticação',
//         sessionId,
//       );

//       const { version, isLatest } = await this.executeWithRetry(
//         () => fetchLatestBaileysVersion(),
//         'buscar versão do Baileys',
//         sessionId,
//       );

//       this.logger.log(
//         `🔧 Usando Baileys v${version.join('.')}, isLatest: ${isLatest}`,
//         { sessionId },
//       );

//       const socket = await this.executeBaileysWithProtection(
//         async () =>
//           await makeWASocket({
//             version,
//             auth: {
//               creds: state.creds,
//               keys: makeCacheableSignalKeyStore(state.keys, this.logger as any),
//             },
//             printQRInTerminal: false,
//             browser: Browsers.macOS('Desktop'),
//             generateHighQualityLinkPreview: true,
//             // 🔧 Configurações de timeout para evitar crashes
//             connectTimeoutMs: 60000, // 60 segundos para conexão inicial
//             qrTimeout: 40000, // 40 segundos para QR code
//             defaultQueryTimeoutMs: 30000, // 30 segundos para queries
//             retryRequestDelayMs: 2000, // 2 segundos entre tentativas
//             // 🛡️ Configurações adicionais de proteção
//             emitOwnEvents: false, // Evita eventos desnecessários
//             shouldIgnoreJid: () => false, // Processa todas as mensagens
//             fireInitQueries: true, // Inicializa queries necessárias
//             markOnlineOnConnect: false, // Não marca como online automaticamente
//           }),
//         sessionId,
//         'makeWASocket',
//       );

//       // Armazenar sessão
//       this.sessions.set(sessionId, {
//         socket,
//         status: 'CONNECTING',
//         sessionId,
//         allowReconnect: true,
//       });

//       // Resetar contador de erros ao inicializar nova conexão
//       this.resetErrorCount(sessionId);

//       // Event listeners com proteção contra crashes
//       socket.ev.on('creds.update', (update) => {
//         this.executeBaileysWithProtection(
//           async () => {
//             this.logSocketOn('creds.update', sessionId);
//             await saveCreds();
//           },
//           sessionId,
//           'creds.update',
//         ).catch((error) => {
//           this.logger.error(
//             `❌ Erro em creds.update para sessão ${sessionId}:`,
//             error,
//           );
//         });
//       });

//       socket.ev.on('connection.update', async (update) => {
//         this.executeBaileysWithProtection(
//           async () => {
//             this.logSocketOn('connection.update', sessionId);
//             const { connection, lastDisconnect, qr } = update;

//             if (qr) {
//               this.logger.log('🎯 QR Code recebido do Baileys', {
//                 sessionId,
//                 qrLength: qr.length,
//                 qrStart: qr.substring(0, 50) + '...',
//                 isDataUrl: qr.startsWith('data:'),
//               });

//               // QR Code gerado - usar formato original do Baileys
//               const session = this.sessions.get(sessionId);
//               if (session) {
//                 session.qrCode = qr;
//                 session.status = 'QR_READY';
//                 this.logger.log('✅ QR Code salvo em memória', { sessionId });
//               } else {
//                 this.logger.error(
//                   '❌ Sessão não encontrada em memória para salvar QR Code',
//                   { sessionId },
//                 );
//               }

//               await this.executeWithRetry(
//                 () =>
//                   this.prisma.whatsappSession.updateMany({
//                     where: { sessionId },
//                     data: {
//                       status: 'QR_READY',
//                       qrCode: qr,
//                     },
//                   }),
//                 'salvar QR Code no banco',
//                 sessionId,
//               );

//               this.logger.log('✅ QR Code salvo no banco', { sessionId });
//             }

//             if (connection === 'close') {
//               await this.handleConnectionClose(
//                 sessionId,
//                 credentialId,
//                 lastDisconnect,
//               );
//             } else if (connection === 'open') {
//               await this.handleConnectionOpen(sessionId, socket);
//             }
//           },
//           sessionId,
//           'connection.update',
//         ).catch((error) => {
//           this.logger.error(
//             `❌ Erro em connection.update para sessão ${sessionId}:`,
//             error,
//           );
//         });
//       });

//       // Adicionar listener para erros de criptografia
//       socket.ev.on('creds.update', async (update) => {
//         this.logSocketOn('creds.update', sessionId);

//         // Verificar se há erro de credenciais
//         if (update && typeof update === 'object' && 'ERROR' in update) {
//           await this.handleCryptographyError(sessionId, update.ERROR);
//         }
//       });

//       // Implementação de todos os listeners com logs estruturados
//       this.setupEventListeners(socket, sessionId);

//       this.logger.log('✅ Conexão WhatsApp inicializada com sucesso', {
//         sessionId,
//       });
//     } catch (error) {
//       return await this.handleErrorSafely(
//         error,
//         'inicialização de conexão WhatsApp',
//         sessionId,
//         async () => {
//           await this.prisma.whatsappSession.updateMany({
//             where: { sessionId },
//             data: { status: 'DISCONNECTED' },
//           });
//           throw new BadRequestException('Erro ao inicializar sessão WhatsApp');
//         },
//       );
//     }
//   }

//   /**
//    * Trata o fechamento de conexão com proteção contra crashes
//    */
//   private async handleConnectionClose(
//     sessionId: string,
//     credentialId: string,
//     lastDisconnect: any,
//   ): Promise<void> {
//     return this.executeWithCrashProtection(
//       async () => {
//         const current = this.sessions.get(sessionId);
//         const allowReconnect = current?.allowReconnect !== false; // default true
//         const statusCode = (lastDisconnect?.error as Boom)?.output?.statusCode;

//         // 🔧 Melhorar tratamento de erros específicos
//         const isConflictError =
//           statusCode === 440 ||
//           lastDisconnect?.error?.message?.includes('conflict') ||
//           lastDisconnect?.error?.message?.includes('Connection Closed');

//         const isLoggedOut =
//           statusCode === (DisconnectReason.loggedOut as number);
//         const shouldReconnect =
//           allowReconnect && !isLoggedOut && !isConflictError;

//         const RED = '\x1b[31m';
//         const RESET = '\x1b[0m';
//         console.log(`${RED}🔌 Conexão fechada${RESET} - ${lastDisconnect?.error?.message || 'Unknown error'}`);

//         this.logger.log('🔌 Conexão fechada', {
//           sessionId,
//           statusCode,
//           errorMessage: lastDisconnect?.error?.message || 'Unknown error',
//         });

//         // Registrar erro específico de conexão
//         if (lastDisconnect?.error) {
//           this.recordError(sessionId, lastDisconnect.error, 'connection');
//         }

//         // 🔧 Tratamento especial para erros de conflito
//         if (isConflictError) {
//           const YELLOW = '\x1b[33m';
//           const RESET = '\x1b[0m';
//           console.log(`${YELLOW}⚠️ Conflito de sessões${RESET} - Resolvendo automaticamente`);

//           this.logger.warn(
//             '⚠️ Erro de conflito detectado - múltiplas sessões detectadas',
//             {
//               sessionId,
//               statusCode,
//               errorMessage: lastDisconnect?.error?.message,
//             },
//           );

//           // Resolver conflito automaticamente
//           try {
//             await this.handleSessionConflict(sessionId, credentialId);

//             // Aguardar um pouco e tentar reconectar
//             setTimeout(async () => {
//               try {
//                 await this.executeWithCrashProtection(
//                   () =>
//                     this.initializeWhatsAppConnection(sessionId, credentialId),
//                   sessionId,
//                   'reconexão pós-conflito',
//                   'connection',
//                 );
//               } catch (error) {
//                 this.logger.error(
//                   '❌ Erro ao tentar reconexão após conflito:',
//                   error,
//                 );
//               }
//             }, 10000); // 10 segundos de delay para conflitos
//           } catch (error) {
//             this.logger.error('❌ Erro ao resolver conflito:', error);
//           }

//           return;
//         }

//         if (shouldReconnect) {
//           // 🔧 Adicionar delay antes de reconectar para evitar loop infinito
//           setTimeout(async () => {
//             try {
//               await this.executeWithCrashProtection(
//                 () =>
//                   this.initializeWhatsAppConnection(sessionId, credentialId),
//                 sessionId,
//                 'reconexão automática',
//                 'connection',
//               );
//             } catch (error) {
//               this.logger.error('❌ Falha na reconexão', {
//                 sessionId,
//                 error: error.message,
//               });
//               // Se falhar na reconexão, agendar reinicialização segura
//               this.scheduleSessionRestart(sessionId);
//             }
//           }, 5000); // 5 segundos de delay
//         }
//       },
//       sessionId,
//       'handleConnectionClose',
//       'connection',
//     );
//   }

//   /**
//    * Trata a abertura de conexão com proteção contra crashes
//    */
//   private async handleConnectionOpen(
//     sessionId: string,
//     socket: any,
//   ): Promise<void> {
//     return this.executeWithCrashProtection(
//       async () => {
//         const GREEN = '\x1b[32m';
//         const RESET = '\x1b[0m';
//         console.log(`${GREEN}✅ Conectado com sucesso${RESET}`);

//         this.logger.log('✅ Conectado com sucesso', { sessionId });

//         const session = this.sessions.get(sessionId);
//         if (session) {
//           session.status = 'CONNECTED';
//           session.qrCode = undefined; // Limpar QR code após conexão
//         }

//         // Obter informações do usuário
//         const userInfo = socket.user;
//         const phoneNumber = userInfo?.id?.split(':')[0] || null;

//         await this.executeWithRetry(
//           () =>
//             this.prisma.whatsappSession.updateMany({
//               where: { sessionId },
//               data: {
//                 status: 'CONNECTED',
//                 phoneNumber: phoneNumber,
//                 qrCode: null,
//               },
//             }),
//           'atualizar status da sessão conectada',
//           sessionId,
//         );

//         // Atualizar status da integração após conexão
//         const connectedSession = await this.executeWithRetry(
//           () =>
//             this.prisma.whatsappSession.findFirst({
//               where: { sessionId },
//               select: { credentialId: true },
//             }),
//           'buscar integração da sessão conectada',
//           sessionId,
//         );

//         if (connectedSession?.credentialId) {
//           await this.updateCredentialStatus(connectedSession.credentialId);
//         }

//         // Resetar contador de erros em caso de sucesso
//         this.resetErrorCount(sessionId);

//         // Limpar histórico de erros após conexão bem-sucedida
//         this.errorHistory.delete(sessionId);
//         // Removido log verboso de histórico limpo
//       },
//       sessionId,
//       'handleConnectionOpen',
//       'connection',
//     );
//   }

//   private setupEventListeners(socket: any, sessionId: string): void {
//     // Blocklist Events
//     socket.ev.on('blocklist.set', async (data) => {
//       this.logSocketOn('blocklist.set', sessionId);
//       this.logSystemEventDetails(
//         'Blocklist.set',
//         'Lista de bloqueio definida',
//         data,
//         sessionId,
//       );
//     });

//     socket.ev.on('blocklist.update', async (data) => {
//       this.logSocketOn('blocklist.update', sessionId);
//       this.logSystemEventDetails(
//         'Blocklist.update',
//         'Lista de bloqueio atualizada',
//         data,
//         sessionId,
//       );
//     });

//     // Call Events
//     socket.ev.on('call', async (data) => {
//       this.logSocketOn('call', sessionId);
//       this.logSystemEventDetails('Call', 'Evento de chamada', data, sessionId);
//     });

//     // Chats Events
//     socket.ev.on('chats.delete', async (data) => {
//       this.logSocketOn('chats.delete', sessionId);
//       this.logSystemEventDetails(
//         'Chats.delete',
//         'Chat deletado',
//         data,
//         sessionId,
//       );
//     });

//     socket.ev.on('chats.phoneNumberShare', async (data) => {
//       this.logSocketOn('chats.phoneNumberShare', sessionId);
//       this.logSystemEventDetails(
//         'Chats.phoneNumberShare',
//         'Compartilhamento de número',
//         data,
//         sessionId,
//       );
//     });

//     socket.ev.on('chats.update', async (data) => {
//       this.logSocketOn('chats.update', sessionId);
//       this.logSystemEventDetails(
//         'Chats.update',
//         'Chat atualizado',
//         data,
//         sessionId,
//       );
//     });

//     socket.ev.on('chats.upsert', async (data) => {
//       this.logSocketOn('chats.upsert', sessionId);
//       this.logSystemEventDetails(
//         'Chats.upsert',
//         'Chat inserido/atualizado',
//         data,
//         sessionId,
//       );
//     });

//     // Connection Events
//     socket.ev.on('connection.update', async (data) => {
//       this.logSocketOn('connection.update', sessionId);
//       this.logSystemEventDetails(
//         'Connection.update',
//         'Status da conexão atualizado',
//         data,
//         sessionId,
//       );
//     });

//     // Contacts Events
//     socket.ev.on('contacts.update', async (data) => {
//       this.logSocketOn('contacts.update', sessionId);
//       this.logSystemEventDetails(
//         'Contacts.update',
//         'Contatos atualizados',
//         data,
//         sessionId,
//       );
//     });

//     socket.ev.on('contacts.upsert', async (data) => {
//       this.logSocketOn('contacts.upsert', sessionId);
//       this.logSystemEventDetails(
//         'Contacts.upsert',
//         'Contatos inseridos/atualizados',
//         data,
//         sessionId,
//       );
//     });

//     // Creds Events
//     socket.ev.on('creds.update', async (data) => {
//       this.logSocketOn('creds.update', sessionId);
//       this.logSystemEventDetails(
//         'Creds.update',
//         'Credenciais atualizadas',
//         data,
//         sessionId,
//       );
//     });

//     // Group Participants Events
//     socket.ev.on('group-participants.update', async (data) => {
//       this.logSocketOn('group-participants.update', sessionId);
//       this.logSystemEventDetails(
//         'Group-participants.update',
//         'Participantes do grupo atualizados',
//         data,
//         sessionId,
//       );
//     });

//     // Group Join Request Events
//     socket.ev.on('group.join-request', async (data) => {
//       this.logSocketOn('group.join-request', sessionId);
//       this.logSystemEventDetails(
//         'Group.join-request',
//         'Solicitação de entrada no grupo',
//         data,
//         sessionId,
//       );
//     });

//     // Groups Events
//     socket.ev.on('groups.update', async (data) => {
//       this.logSocketOn('groups.update', sessionId);
//       this.logSystemEventDetails(
//         'Groups.update',
//         'Grupos atualizados',
//         data,
//         sessionId,
//       );
//     });

//     socket.ev.on('groups.upsert', async (data) => {
//       this.logSocketOn('groups.upsert', sessionId);
//       this.logSystemEventDetails(
//         'Groups.upsert',
//         'Grupos inseridos/atualizados',
//         data,
//         sessionId,
//       );
//     });

//     // Labels Events
//     socket.ev.on('labels.association', async (data) => {
//       this.logSocketOn('labels.association', sessionId);
//       this.logSystemEventDetails(
//         'Labels.association',
//         'Associação de labels',
//         data,
//         sessionId,
//       );
//     });

//     socket.ev.on('labels.edit', async (data) => {
//       this.logSocketOn('labels.edit', sessionId);
//       this.logSystemEventDetails(
//         'Labels.edit',
//         'Label editada',
//         data,
//         sessionId,
//       );
//     });

//     // Message Receipt Events
//     socket.ev.on('message-receipt.update', async (data) => {
//       this.logSocketOn('message-receipt.update', sessionId);
//       this.logSystemEventDetails(
//         'Message-receipt.update',
//         'Recebimento de mensagem atualizado',
//         data,
//         sessionId,
//       );
//     });

//     // Messages Events
//     socket.ev.on('messages.delete', async (data) => {
//       this.logSocketOn('messages.delete', sessionId);
//       this.logSystemEventDetails(
//         'Messages.delete',
//         'Mensagens deletadas',
//         data,
//         sessionId,
//       );
//     });

//     socket.ev.on('messages.media-update', async (data) => {
//       this.logSocketOn('messages.media-update', sessionId);
//       this.logSystemEventDetails(
//         'Messages.media-update',
//         'Mídia de mensagem atualizada',
//         data,
//         sessionId,
//       );
//     });

//     socket.ev.on('messages.reaction', async (data) => {
//       this.logSocketOn('messages.reaction', sessionId);
//       this.logSystemEventDetails(
//         'Messages.reaction',
//         'Reação de mensagem',
//         data,
//         sessionId,
//       );
//     });

//     socket.ev.on('messages.update', async (data) => {
//       this.logSocketOn('messages.update', sessionId);
//       this.logSystemEventDetails(
//         'Messages.update',
//         'Mensagens atualizadas',
//         data,
//         sessionId,
//       );
//     });

//     socket.ev.on('messages.upsert', async (data) => {
//       this.logSocketOn('messages.upsert', sessionId);
//       this.logger.log(
//         `[${sessionId}] Messages.upsert - Mensagens inseridas/atualizadas`,
//         {
//           sessionId,
//           event: 'messages.upsert',
//           data: JSON.stringify(data),
//           timestamp: new Date().toISOString(),
//         },
//       );

//       this.receiveWhatsappConversationUpdate(data, sessionId).catch((error) => {
//         this.logger.error('Erro ao processar atualização de conversa', {
//           error: error.message,
//           sessionId,
//         });
//       });
//     });

//     // Messaging History Events
//     socket.ev.on('messaging-history.set', async (data) => {
//       this.logSocketOn('messaging-history.set', sessionId);
//       this.logSystemEventDetails(
//         'Messaging-history.set',
//         'Histórico de mensagens definido',
//         data,
//         sessionId,
//       );
//     });

//     // Presence Events
//     socket.ev.on('presence.update', async (data) => {
//       this.logSocketOn('presence.update', sessionId);
//       this.logSystemEventDetails(
//         'Presence.update',
//         'Presença atualizada',
//         data,
//         sessionId,
//       );
//     });
//   }

//   /**
//    * Processa atualizações de conversa do WhatsApp vindas do WebSocket
//    * Retorna apenas a última mensagem recebida/enviada
//    * Implementa os princípios SOLID e Clean Code
//    *
//    * @param data - Dados do evento WebSocket do Baileys
//    * @param sessionId - ID da sessão do WhatsApp
//    */
//   private async receiveWhatsappConversationUpdate(
//     data: any,
//     sessionId?: string,
//   ): Promise<WebhookRequest | null> {
//     try {
//       // Validação dos dados recebidos
//       if (!isValidBaileysWebSocketEvent(data)) {
//         this.logger.warn('Dados de evento WebSocket inválidos recebidos', {
//           data,
//         });
//         return null;
//       }

//       // Obter sessionId dos dados ou usar o fornecido
//       const effectiveSessionId = sessionId || 'unknown';

//       // ✅ NOVA VALIDAÇÃO: Verificar se a sessão está conectada, ativa e a integração está ativa
//       const sessionValidation =
//         await this.validateSessionAndCredential(effectiveSessionId);
//       if (!sessionValidation.isValid) {
//         this.logger.warn(
//           `Atualizações do WhatsApp ignoradas - ${sessionValidation.reason}`,
//           {
//             sessionId: effectiveSessionId,
//             sessionStatus: sessionValidation.sessionStatus,
//             sessionActive: sessionValidation.sessionActive,
//             credentialStatus: sessionValidation.credentialStatus,
//           },
//         );
//         return null;
//       }

//       // Log para debug (pode ser removido em produção)
//       console.log(
//         data,
//         'data-to-receive-message of whatsapp conversation update',
//       );
//       console.log(
//         data.messages,
//         'messages-to-receive-message of whatsapp conversation update',
//       );

//       // Processar apenas a última mensagem usando o formatador
//       const lastMessage = BaileysDataFormatter.processLastMessage(
//         data,
//         effectiveSessionId,
//       );

//       if (lastMessage) {
//         console.log(
//           'Conteudo do lastMessage',
//           lastMessage.content.payload.text,
//         );
//         // Verificar se é um evento do sistema
//         if (this.isSystemEvent(lastMessage)) {
//           console.log('É um evento do sistema...');
//           this.logSystemEvent(lastMessage, effectiveSessionId);
//           return null; // Não processar eventos do sistema como dialogs
//         }

//         this.logger.log(
//           `Processada última mensagem para sessão ${effectiveSessionId}`,
//           {
//             messageId: lastMessage.metadata.messageId,
//             sender: lastMessage.sender.identifier,
//             content: lastMessage.content.payload.text,
//           },
//         );

//         console.log(lastMessage, 'DIALOG - Formatted');

//         // Processar mensagem e criar/atualizar contato, thread e dialog
//         this.processIncomingMessage(lastMessage, effectiveSessionId).catch(
//           (error) => {
//             this.logger.error(
//               'Erro ao processar mensagem de forma assíncrona',
//               { error: error.message },
//             );
//           },
//         );
//       } else {
//         this.logger.warn(
//           `Nenhuma mensagem válida encontrada para sessão ${effectiveSessionId}`,
//         );
//       }

//       return lastMessage;
//     } catch (error) {
//       this.logger.error('Erro ao processar atualização de conversa', {
//         error: error.message,
//         data,
//         sessionId,
//       });
//       return null;
//     }
//   }

//   /**
//    * Valida se a sessão está conectada, ativa e a integração está ativa
//    * Aplicando o princípio da Responsabilidade Única (SRP)
//    */
//   private async validateSessionAndCredential(sessionId: string): Promise<{
//     isValid: boolean;
//     reason: string;
//     sessionStatus?: string;
//     sessionActive?: boolean;
//     credentialStatus?: string;
//   }> {
//     try {
//       // Buscar sessão no banco de dados
//       const session = await this.prisma.whatsappSession.findFirst({
//         where: { sessionId },
//         include: {
//           credential: {
//             select: {
//               status: true,
//             },
//           },
//         },
//       });

//       if (!session) {
//         return {
//           isValid: false,
//           reason: 'Sessão não encontrada no banco de dados.',
//         };
//       }

//       if (!session.isActive) {
//         this.logger.log(
//           `Sessão ${sessionId} está desativada mas pode processar mensagens se conectada`,
//           {
//             sessionId,
//             isActive: session.isActive,
//             status: session.status,
//           },
//         );
//       }

//       // Verificar se a sessão está conectada
//       if (session.status !== 'CONNECTED') {
//         return {
//           isValid: false,
//           reason: 'Sessão não está conectada.',
//           sessionStatus: session.status,
//           sessionActive: session.isActive,
//         };
//       }

//       // Verificar se a integração está ativa
//       if (!session.credential || session.credential.status !== 'ACTIVE') {
//         return {
//           isValid: false,
//           reason: 'Integração não está ativa.',
//           sessionStatus: session.status,
//           sessionActive: session.isActive,
//           credentialStatus: session.credential?.status,
//         };
//       }

//       // Todas as validações passaram
//       return {
//         isValid: true,
//         reason: 'Sessão e integração válidas.',
//         sessionStatus: session.status,
//         sessionActive: session.isActive,
//         credentialStatus: session.credential.status,
//       };
//     } catch (error) {
//       this.logger.error('Erro ao validar sessão e integração', {
//         error: error.message,
//         sessionId,
//       });
//       return {
//         isValid: false,
//         reason: 'Erro ao validar sessão e integração.',
//       };
//     }
//   }

//   /**
//    * Verifica se a mensagem é um evento do sistema
//    * Aplicando o princípio da Responsabilidade Única (SRP)
//    */
//   private isSystemEvent(message: WebhookRequest): boolean {
//     // Verificar se é um messageStub (evento do sistema)
//     if (
//       typeof message.metadata.messageStubType === 'number' &&
//       !Number.isNaN(message.metadata.messageStubType)
//     ) {
//       console.log('É um messageStub', message.metadata.messageStubType);
//       return true;
//     }

//     // Verificar se o texto contém indicadores de sistema
//     const text = message.content?.payload?.text || '';
//     const systemIndicators = [
//       '[Sistema]',
//       'Sistema:',
//       'System:',
//       'Tipo:',
//       'Parâmetros:',
//       'No session record',
//       'messageStubType',
//     ];

//     return systemIndicators.some((indicator) =>
//       text.toLowerCase().includes(indicator.toLowerCase()),
//     );
//   }

//   /**
//    * Loga eventos do sistema com detalhes coloridos e emojis
//    * Aplicando o princípio da Responsabilidade Única (SRP)
//    */
//   private logSystemEvent(message: WebhookRequest, sessionId: string): void {
//     const YELLOW = '\x1b[33m';
//     const BLUE = '\x1b[34m';
//     const CYAN = '\x1b[36m';
//     const RESET = '\x1b[0m';

//     const sender = message.sender.identifier;
//     const destination = message.destination.identifier;
//     const eventType = message.metadata.messageStubType || 'UNKNOWN';
//     const parameters = message.metadata.messageStubParameters || [];
//     const text = message.content?.payload?.text || '';

//     console.log(`${YELLOW}🔔 EVENTO DO SISTEMA WHATSAPP${RESET}`);
//     console.log(`${BLUE}📱 Sessão:${RESET} ${sessionId}`);
//     console.log(`${BLUE}👤 Sender:${RESET} ${sender}`);
//     console.log(`${BLUE}🎯 Destination:${RESET} ${destination}`);
//     console.log(`${BLUE}📋 Tipo de Evento:${RESET} ${eventType}`);

//     if (parameters.length > 0) {
//       console.log(`${BLUE}⚙️  Parâmetros:${RESET} ${parameters.join(', ')}`);
//     }

//     if (text) {
//       console.log(`${BLUE}💬 Texto:${RESET} ${text}`);
//     }

//     console.log(`${CYAN}⏰ Timestamp:${RESET} ${message.timestamp}`);
//     console.log(`${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${RESET}\n`);

//     // Log estruturado para monitoramento
//     this.logger.log(`🔔 Evento do sistema WhatsApp processado`, {
//       sessionId,
//       sender,
//       destination,
//       eventType,
//       parameters,
//       text,
//       timestamp: message.timestamp,
//     });
//   }

//   /**
//    * Loga detalhes de eventos do sistema com formatação colorida
//    * Aplicando o princípio da Responsabilidade Única (SRP)
//    */
//   private logSystemEventDetails(
//     eventName: string,
//     description: string,
//     data: any,
//     sessionId: string,
//   ): void {
//     const GREEN = '\x1b[32m';
//     const BLUE = '\x1b[34m';
//     const RESET = '\x1b[0m';

//     // Log apenas eventos importantes
//     if (['Connection.update', 'Creds.update', 'Messages.upsert'].includes(eventName)) {
//       console.log(`${GREEN}📱 ${eventName}${RESET}: ${description}`);

//       this.logger.log(`📱 ${eventName}: ${description}`, {
//         sessionId,
//         event: eventName,
//         description,
//         timestamp: new Date().toISOString(),
//       });
//     }
//   }

//   /**
//    * Processa mensagem recebida e cria/atualiza contato, thread e dialog
//    * Implementa os princípios SOLID e Clean Code
//    *
//    * @param message - Mensagem formatada do WhatsApp
//    * @param sessionId - ID da sessão do WhatsApp
//    */
//   private async processIncomingMessage(
//     message: WebhookRequest,
//     sessionId: string,
//   ): Promise<void> {
//     try {
//       // 1. Identificar se é mensagem enviada ou recebida (já identificado em message.metadata.fromMe)
//       const isMessageFromMe = message.metadata.fromMe;

//       this.logger.log(`Processando mensagem - FromMe: ${isMessageFromMe}`, {
//         sessionId,
//         sender: message.sender.identifier,
//         messageId: message.metadata.messageId,
//       });

//       // 2. Obter informações da integração e workspace
//       const credential = await this.getCredentialBySessionId(sessionId);
//       if (!credential?.workspaceId) {
//         this.logger.warn(
//           `Integração não encontrada ou sem workspace para sessão ${sessionId}`,
//         );
//         return;
//       }

//       // 3. Processar contato para todas as mensagens (recebidas e enviadas)
//       this.logger.log(`Processando mensagem - FromMe: ${isMessageFromMe}`, {
//         sessionId,
//         fromMe: isMessageFromMe,
//       });

//       await this.processContactMessage(message, credential);
//     } catch (error) {
//       this.logger.error('Erro ao processar mensagem recebida', {
//         error: error.message,
//         sessionId,
//         messageId: message.metadata.messageId,
//       });
//     }
//   }

//   /**
//    * Obtém informações da integração com workspace a partir do sessionId
//    * Aplicando o princípio da Responsabilidade Única (SRP)
//    *
//    * Fluxo: sessionId -> WhatsappSession -> Credential -> Workspace
//    */
//   private async getCredentialBySessionId(sessionId: string): Promise<any> {
//     try {
//       const whatsappSession = await this.prisma.whatsappSession.findFirst({
//         where: { sessionId },
//         include: {
//           credential: {
//             include: {
//               workspace: true,
//               app: true,
//             },
//           },
//         },
//       });

//       if (!whatsappSession?.credential) {
//         this.logger.warn(
//           `Sessão WhatsApp ou integração não encontrada para sessionId: ${sessionId}`,
//         );
//         return null;
//       }

//       this.logger.log(`Integração encontrada para sessionId ${sessionId}`, {
//         credentialId: whatsappSession.credential.id,
//         workspaceId: whatsappSession.credential.workspaceId,
//         appId: whatsappSession.credential.appId,
//       });

//       return whatsappSession.credential;
//     } catch (error) {
//       this.logger.error('Erro ao buscar integração por sessionId', {
//         error: error.message,
//         sessionId,
//       });
//       return null;
//     }
//   }

//   /**
//    * Processa mensagem de contato - verifica se existe, cria se necessário, e gerencia thread/dialog
//    * Aplicando o princípio da Responsabilidade Única (SRP)
//    */
//   private async processContactMessage(
//     message: WebhookRequest,
//     credential: any,
//   ): Promise<void> {
//     try {
//       const isMessageFromMe = message.metadata.fromMe;

//       // 🔧 CORREÇÃO: Agora o formatador já corrige sender/destination
//       // Para mensagens fromMe: sender = agente, destination = contato
//       // Para mensagens recebidas: sender = contato, destination = agente
//       // Sempre usar o contato (sender para recebidas, destination para enviadas)
//       const phoneNumber = isMessageFromMe
//         ? message.destination.identifier
//         : message.sender.identifier;

//       const workspaceId = credential.workspaceId!;

//       this.logger.log(`📱 Processando mensagem - FromMe: ${isMessageFromMe}`, {
//         phoneNumber,
//         workspaceId,
//         sender: message.sender.identifier,
//         destination: message.destination.identifier,
//       });

//       // 1. Verificar se contato existe no workspace
//       let contact = await this.findContactByPhone(phoneNumber, workspaceId);

//       if (!contact) {
//         // 2. Se não existir, criar contato
//         contact = await this.createContactFromMessage(message, workspaceId);
//         this.logger.log(`🆕 Novo contato criado: ${contact.id}`, {
//           phoneNumber,
//           workspaceId,
//           fromMe: isMessageFromMe,
//         });
//       } else {
//         this.logger.log(`👤 Contato existente encontrado: ${contact.id}`, {
//           phoneNumber,
//           workspaceId,
//           fromMe: isMessageFromMe,
//         });
//       }

//       // 3. Buscar ou criar thread para este contato + app
//       let thread = await this.findThreadByContactAndApp(contact.id);

//       if (!thread) {
//         // 4. Se não existir thread, criar
//         this.logger.log(`🔨 CRIANDO NOVA THREAD para contato: ${contact.id}`, {
//           contactId: contact.id,
//           contactName: contact.name,
//           fromMe: isMessageFromMe,
//         });
//         thread = await this.createThreadForContact(contact);
//         this.logger.log(`✅ Nova thread criada: ${thread.id}`, {
//           contactId: contact.id,
//           threadId: thread.id,
//           fromMe: isMessageFromMe,
//         });
//       } else {
//         this.logger.log(`📋 Thread existente encontrada: ${thread.id}`, {
//           contactId: contact.id,
//           threadId: thread.id,
//           fromMe: isMessageFromMe,
//         });
//       }

//       // 5. Criar dialog com a mensagem
//       const dialog = await this.createDialogFromMessage(message, thread.id);
//       if (dialog) {
//         this.logger.log(`💬 Dialog criado com sucesso: ${dialog.id}`, {
//           threadId: thread.id,
//           fromMe: isMessageFromMe,
//         });
//       }

//       // 6. Executar agente se disponível
//       console.log('🚀 CHAMANDO executeAgentIfAvailable...');
//       console.log('📋 Dados da integração:', {
//         id: credential.id,
//         name: credential.name,
//         status: credential.status,
//         agentId: credential.agentId,
//       });

//       await this.executeAgentIfAvailable(
//         message,
//         credential,
//         contact,
//         thread.id,
//       );
//     } catch (error) {
//       this.logger.error('❌ Erro ao processar mensagem de contato', {
//         error: error.message,
//         phoneNumber: message.sender.identifier,
//         workspaceId: credential.workspaceId,
//         fromMe: message.metadata.fromMe,
//       });
//     }
//   }

//   /**
//    * Busca contato por telefone no workspace com cache
//    * Aplicando o princípio da Interface Segregation (ISP)
//    */
//   private async findContactByPhone(
//     phoneNumber: string,
//     workspaceId: string,
//   ): Promise<Contact | null> {
//     try {
//       const cacheKey = this.generateCacheKey(phoneNumber, workspaceId);
//       const cached = this.contactCache.get(cacheKey);

//       // Verificar cache primeiro
//       if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
//         this.logger.log(
//           `📋 Contato encontrado no cache: ${cached.contact.id}`,
//           {
//             phoneNumber,
//             workspaceId,
//           },
//         );
//         return cached.contact;
//       }

//       // Buscar no banco de dados
//       const contact = await this.prisma.contact.findFirst({
//         where: {
//           workspaceId,
//           channels: {
//             some: {
//               type: 'WHATSAPP',
//               source: phoneNumber,
//               deletedAt: null,
//             },
//           },
//           deletedAt: null,
//         },
//       });

//       // Adicionar ao cache se encontrado
//       if (contact) {
//         this.contactCache.set(cacheKey, {
//           contact,
//           timestamp: Date.now(),
//         });
//         this.logger.log(`💾 Contato adicionado ao cache: ${contact.id}`, {
//           phoneNumber,
//           workspaceId,
//         });
//       }

//       return contact;
//     } catch (error) {
//       this.logger.error('Erro ao buscar contato por telefone', {
//         error: error.message,
//         phoneNumber,
//         workspaceId,
//       });
//       return null;
//     }
//   }

//   /**
//    * Cria novo contato a partir da mensagem
//    * Aplicando o princípio da Responsabilidade Única (SRP)
//    */
//   private async createContactFromMessage(
//     message: WebhookRequest,
//     workspaceId: string,
//   ): Promise<Contact> {
//     try {
//       const phoneNumber = message.sender.identifier;
//       const contactName = message.metadata.pushName || phoneNumber;

//       // Tentar obter a foto do perfil do WhatsApp
//       let profilePictureUrl: string | undefined;
//       try {
//         profilePictureUrl = await this.getWhatsAppProfilePicture(phoneNumber);
//       } catch (error) {
//         this.logger.warn(
//           'Não foi possível obter a foto do perfil do WhatsApp',
//           {
//             phoneNumber,
//             error: error.message,
//           },
//         );
//       }

//       const createContactDto: CreateContactDto = {
//         name: contactName,
//         workspaceId: workspaceId,
//         phone: phoneNumber,
//         photoUrl: profilePictureUrl,
//       };

//       const contact = await this.contactService.create(createContactDto);

//       // Criar channel do WhatsApp para este contato
//       await this.createWhatsAppChannel(contact.id, phoneNumber);

//       return contact;
//     } catch (error) {
//       this.logger.error('Erro ao criar contato da mensagem', {
//         error: error.message,
//         workspaceId,
//       });
//       throw error;
//     }
//   }

//   /**
//    * Obtém a foto do perfil do WhatsApp
//    * Aplicando o princípio da Responsabilidade Única (SRP)
//    */
//   private async getWhatsAppProfilePicture(
//     phoneNumber: string,
//   ): Promise<string | undefined> {
//     try {
//       // Buscar uma sessão ativa do WhatsApp
//       const activeSession = Array.from(this.sessions.values()).find(
//         (session) => session.status === 'CONNECTED',
//       );

//       if (!activeSession?.socket) {
//         this.logger.warn(
//           'Nenhuma sessão WhatsApp ativa encontrada para obter foto do perfil',
//         );
//         return undefined;
//       }

//       const jid = `${phoneNumber}@s.whatsapp.net`;

//       // Tentar obter a foto do perfil usando diferentes métodos do Baileys
//       try {
//         // Método 1: Tentar obter informações do contato
//         const contact = await activeSession.socket.getContactInfo(jid);
//         if (contact?.imgUrl) {
//           this.logger.log(
//             `📸 Foto do perfil obtida para ${phoneNumber}: ${contact.imgUrl}`,
//           );
//           return contact.imgUrl;
//         }
//       } catch (error) {
//         this.logger.warn('Método getContactInfo falhou, tentando alternativa', {
//           phoneNumber,
//           error: error.message,
//         });
//       }

//       // Método 2: Tentar obter a foto diretamente
//       try {
//         const profilePictureUrl =
//           await activeSession.socket.profilePictureUrl(jid);
//         if (profilePictureUrl) {
//           this.logger.log(
//             `📸 Foto do perfil obtida (método alternativo) para ${phoneNumber}: ${profilePictureUrl}`,
//           );
//           return profilePictureUrl;
//         }
//       } catch (error) {
//         this.logger.warn('Método profilePictureUrl também falhou', {
//           phoneNumber,
//           error: error.message,
//         });
//       }

//       return undefined;
//     } catch (error) {
//       this.logger.warn('Erro ao obter foto do perfil do WhatsApp', {
//         phoneNumber,
//         error: error.message,
//       });
//       return undefined;
//     }
//   }

//   /**
//    * Cria channel do WhatsApp para o contato
//    * Aplicando o princípio da Responsabilidade Única (SRP)
//    */
//   private async createWhatsAppChannel(
//     contactId: string,
//     phoneNumber: string,
//   ): Promise<void> {
//     try {
//       await this.prisma.channel.create({
//         data: {
//           type: 'WHATSAPP',
//           source: phoneNumber,
//           isActive: true,
//           isPrimary: true,
//           contactId,
//           metadata: {
//             phoneNumber,
//             platform: 'whatsapp',
//           },
//         },
//       });
//     } catch (error) {
//       this.logger.error('Erro ao criar channel do WhatsApp', {
//         error: error.message,
//         contactId,
//         phoneNumber,
//       });
//       throw error;
//     }
//   }

//   /**
//    * Busca integração WhatsApp adequada para o contato
//    * Aplicando o princípio da Responsabilidade Única (SRP)
//    */
//   private async findWhatsappCredentialForContact(
//     contact: Contact,
//   ): Promise<any> {
//     try {
//       if (!contact.phone) {
//         this.logger.warn('Contato não possui número de telefone', {
//           contactId: contact.id,
//           contactName: contact.name,
//         });
//         return null;
//       }

//       // Buscar integrações WhatsApp do workspace do contato
//       console.log(
//         '🔍 Buscando integrações com workspaceId:',
//         contact.workspaceId,
//       );

//       const credentials = await this.prisma.credential.findMany({
//         where: {
//           workspaceId: contact.workspaceId,
//           app: {
//             slug: 'WHATSAPP_WEB',
//           },
//         },
//         include: {
//           app: true,
//           whatsappSessions: {
//             where: {
//               isActive: true,
//               status: 'CONNECTED',
//             },
//             select: {
//               id: true,
//               sessionId: true,
//               isActive: true,
//               status: true,
//               phoneNumber: true,
//             },
//           },
//         },
//       });

//       console.log('🔍 Query executada - integrações brutas:', {
//         total: credentials.length,
//         credentials: credentials.map((i) => ({
//           id: i.id,
//           name: i.name,
//           status: i.status,
//           app: i.app?.slug,
//           sessionsCount: i.whatsappSessions.length,
//           sessions: i.whatsappSessions.map((s) => ({
//             sessionId: s.sessionId,
//             isActive: s.isActive,
//             status: s.status,
//             phoneNumber: s.phoneNumber,
//           })),
//         })),
//       });

//       console.log('🔍 Integrações encontradas:', {
//         total: credentials.length,
//         credentials: credentials.map((i) => ({
//           id: i.id,
//           name: i.name,
//           sessionsCount: i.whatsappSessions.length,
//           sessions: i.whatsappSessions.map((s) => ({
//             sessionId: s.sessionId,
//             isActive: s.isActive,
//             status: s.status,
//             phoneNumber: s.phoneNumber,
//           })),
//         })),
//       });

//       this.logger.log(
//         `🔍 Buscando integração WhatsApp para contato: ${contact.id}`,
//         {
//           contactId: contact.id,
//           contactPhone: contact.phone,
//           workspaceId: contact.workspaceId,
//           credentialsFound: credentials.length,
//         },
//       );

//       // Filtrar integrações que tenham sessões ativas
//       const activeCredentials = credentials.filter(
//         (credential) =>
//           credential.whatsappSessions &&
//           credential.whatsappSessions.length > 0,
//       );

//       console.log('🔍 Integrações com sessões ativas:', {
//         total: activeCredentials.length,
//         activeCredentials: activeCredentials.map((i) => ({
//           id: i.id,
//           name: i.name,
//           sessionsCount: i.whatsappSessions.length,
//           sessions: i.whatsappSessions.map((s) => ({
//             sessionId: s.sessionId,
//             isActive: s.isActive,
//             status: s.status,
//             phoneNumber: s.phoneNumber,
//           })),
//         })),
//       });

//       if (activeCredentials.length === 0) {
//         this.logger.warn('Nenhuma integração WhatsApp ativa encontrada', {
//           contactId: contact.id,
//           workspaceId: contact.workspaceId,
//         });
//         return null;
//       }

//       // Priorizar integração que tenha sessão com phoneNumber igual ao contato
//       // (caso seja uma conversa interna)
//       const matchingPhoneCredential = activeCredentials.find((credential) =>
//         credential.whatsappSessions.some(
//           (session) => session.phoneNumber === contact.phone,
//         ),
//       );

//       if (matchingPhoneCredential) {
//         this.logger.log(
//           `✅ Integração encontrada com phoneNumber matching: ${matchingPhoneCredential.id}`,
//           {
//             contactId: contact.id,
//             contactPhone: contact.phone,
//             credentialId: matchingPhoneCredential.id,
//             sessionPhoneNumber:
//               matchingPhoneCredential.whatsappSessions[0]?.phoneNumber,
//           },
//         );
//         return matchingPhoneCredential;
//       }

//       // Se não encontrar matching, usar a primeira integração ativa
//       const firstActiveCredential = activeCredentials[0];
//       this.logger.log(
//         `✅ Usando primeira integração ativa: ${firstActiveCredential.id}`,
//         {
//           contactId: contact.id,
//           contactPhone: contact.phone,
//           credentialId: firstActiveCredential.id,
//           sessionPhoneNumber:
//             firstActiveCredential.whatsappSessions[0]?.phoneNumber,
//         },
//       );

//       return firstActiveCredential;
//     } catch (error) {
//       this.logger.error('Erro ao buscar integração WhatsApp para contato', {
//         error: error.message,
//         contactId: contact.id,
//         contactPhone: contact.phone,
//       });
//       return null;
//     }
//   }

//   /**
//    * Busca thread existente para contato e integração WhatsApp com cache
//    * Aplicando o princípio da Interface Segregation (ISP)
//    */
//   private async findThreadByContactAndApp(
//     contactId: string,
//   ): Promise<Thread | null> {
//     try {
//       const cacheKey = this.generateThreadCacheKey(contactId);
//       const cached = this.threadCache.get(cacheKey);

//       // Verificar cache primeiro
//       if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
//         // Verificar se a thread ainda existe no banco
//         const threadExists = await this.prisma.thread.findUnique({
//           where: { id: cached.thread.id },
//           select: { id: true },
//         });

//         if (threadExists) {
//           this.logger.log(
//             `📋 Thread encontrada no cache: ${cached.thread.id}`,
//             {
//               contactId,
//             },
//           );
//           return cached.thread;
//         } else {
//           // Thread não existe mais, limpar cache
//           this.threadCache.delete(cacheKey);
//           this.logger.log(
//             `🗑️ Cache limpo - thread não existe mais: ${cached.thread.id}`,
//           );
//         }
//       }

//       // Buscar thread que tenha o contato como membro e sessionId
//       const threadWithContact = await this.prisma.thread.findFirst({
//         where: {
//           members: {
//             some: {
//               entity: 'CONTACT',
//               entityId: contactId,
//             },
//           },
//           sessionId: {
//             not: null,
//           },
//           isDeleted: false,
//         },
//         include: {
//           members: {
//             where: {
//               entity: 'CONTACT',
//               entityId: contactId,
//             },
//           },
//           whatsappSession: {
//             include: {
//               credential: {
//                 include: {
//                   app: true,
//                 },
//               },
//             },
//           },
//         },
//       });

//       if (threadWithContact && threadWithContact.sessionId) {
//         this.logger.log(
//           `✅ Thread encontrada com contato e sessão WhatsApp: ${threadWithContact.id}`,
//           {
//             contactId,
//             threadId: threadWithContact.id,
//             sessionId: threadWithContact.sessionId,
//             membersCount: threadWithContact.members.length,
//           },
//         );

//         // Adicionar ao cache
//         this.threadCache.set(cacheKey, {
//           thread: threadWithContact,
//           timestamp: Date.now(),
//         });

//         return threadWithContact;
//       }

//       this.logger.log(
//         `📭 Nenhuma thread encontrada para contato: ${contactId} - DEVERIA CRIAR NOVA THREAD`,
//         {
//           contactId,
//         },
//       );

//       // Limpar cache desatualizado
//       this.threadCache.delete(cacheKey);
//       this.logger.log(`🗑️ Cache limpo para contato: ${contactId}`);

//       return null;
//     } catch (error) {
//       this.logger.error('Erro ao buscar thread por contato e integração', {
//         error: error.message,
//         contactId,
//       });
//       return null;
//     }
//   }

//   /**
//    * Cria nova thread para o contato e adiciona como membro
//    * Aplicando o princípio da Responsabilidade Única (SRP)
//    */
//   private async createThreadForContact(contact: Contact): Promise<Thread> {
//     try {
//       // 1. Buscar integração WhatsApp ativa para o workspace
//       this.logger.log(
//         `🔍 Buscando integração WhatsApp para contato: ${contact.id}`,
//         {
//           contactId: contact.id,
//           contactName: contact.name,
//           workspaceId: contact.workspaceId,
//         },
//       );

//       const whatsappCredential =
//         await this.findWhatsappCredentialForContact(contact);
//       if (!whatsappCredential) {
//         this.logger.error(
//           `❌ Nenhuma integração WhatsApp ativa encontrada para contato: ${contact.id}`,
//           {
//             contactId: contact.id,
//             workspaceId: contact.workspaceId,
//           },
//         );
//         throw new Error('❌ Nenhuma integração WhatsApp ativa encontrada');
//       }

//       this.logger.log(`✅ Integração encontrada: ${whatsappCredential.id}`, {
//         contactId: contact.id,
//         credentialId: whatsappCredential.id,
//       });

//       // 2. Buscar sessão ativa
//       const activeSession = whatsappCredential.whatsappSessions.find(
//         (session) => session.isActive && session.status === 'CONNECTED',
//       );
//       if (!activeSession) {
//         throw new Error('❌ Nenhuma sessão WhatsApp ativa encontrada');
//       }

//       this.logger.log('✅ Integração e sessão encontradas:', {
//         credentialId: whatsappCredential.id,
//         sessionId: activeSession.sessionId,
//       });

//       // 3. Criar a thread com sessionId
//       const createThreadDto: CreateThreadDto = {
//         sessionId: activeSession.sessionId,
//         metadata: {
//           contactId: contact.id,
//           credentialId: whatsappCredential.id,
//         },
//       };
//       const thread = await this.threadService.create(createThreadDto);

//       this.logger.log(`✅ Thread criada: ${thread.id}`, {
//         contactId: contact.id,
//         sessionId: activeSession.sessionId,
//       });

//       // 4. Adicionar apenas o contato como membro da thread (sender)
//       const createContactThreadMemberDto = {
//         entity: 'CONTACT' as const,
//         entityId: contact.id,
//         threadId: thread.id,
//         status: 'ACTIVE',
//         metadata: {
//           contactName: contact.name,
//           contactPhone: contact.phone,
//           role: 'sender',
//           addedAt: new Date().toISOString(),
//         },
//       };

//       console.log(
//         '🔧 Criando ThreadMember com dados:',
//         createContactThreadMemberDto,
//       );

//       try {
//         await this.threadMemberService.create(createContactThreadMemberDto);
//         console.log('✅ ThreadMember criado com sucesso');
//       } catch (error) {
//         console.error('❌ Erro ao criar ThreadMember:', error);
//         this.logger.error('Erro ao criar ThreadMember', {
//           error: error.message,
//           stack: error.stack,
//           dto: createContactThreadMemberDto,
//         });
//         throw error;
//       }

//       this.logger.log(
//         `✅ ThreadMember criado para contato (sender): ${contact.id}`,
//         {
//           threadId: thread.id,
//           contactId: contact.id,
//         },
//       );

//       return thread;
//     } catch (error) {
//       this.logger.error('Erro ao criar thread para contato', {
//         error: error.message,
//         contactId: contact.id,
//       });
//       throw error;
//     }
//   }

//   /**
//    * Cria dialog a partir da mensagem
//    * Aplicando o princípio da Responsabilidade Única (SRP)
//    */
//   private async createDialogFromMessage(
//     message: WebhookRequest,
//     threadId: string,
//   ): Promise<Dialog | null> {
//     try {
//       // Extrair o texto real da mensagem
//       const messageText =
//         message.content?.payload?.text || '[Mensagem sem texto]';

//       // Verificar se é uma mensagem não textual e pular
//       if (messageText === '[Mensagem não textual]') {
//         console.log('🚫 Pulando criação de dialog para mensagem não textual:', {
//           messageId: message.metadata.messageId,
//           threadId,
//         });
//         return null;
//       }

//       const createDialogDto: CreateDialogDto = {
//         threadId,
//         sessionId: message.session_id,
//         sender: message.sender,
//         destination: message.destination,
//         content: {
//           type: message.content?.type || 'TEXT',
//           text: messageText,
//           payload: message.content, // Manter o conteúdo original como payload
//         },
//         metadata: message.metadata,
//         timestamp: message.timestamp,
//       };

//       this.logger.log(
//         `💬 Dialog criado com texto: ${messageText.substring(0, 100)}...`,
//         {
//           threadId,
//           messageType: message.content?.type,
//           messageId: message.metadata.messageId,
//         },
//       );

//       return await this.dialogService.create(createDialogDto);
//     } catch (error) {
//       this.logger.error('Erro ao criar dialog da mensagem', {
//         error: error.message,
//         threadId,
//         messageId: message.metadata.messageId,
//       });
//       throw error;
//     }
//   }

//   /**
//    * Inicia limpeza periódica do cache
//    * Aplicando o princípio da Responsabilidade Única (SRP)
//    */
//   private startCacheCleanup(): void {
//     setInterval(() => {
//       const now = Date.now();
//       let cleanedContacts = 0;
//       let cleanedThreads = 0;

//       // Limpar cache de contatos expirados
//       for (const [key, cache] of this.contactCache.entries()) {
//         if (now - cache.timestamp > this.CACHE_TTL) {
//           this.contactCache.delete(key);
//           cleanedContacts++;
//         }
//       }

//       // Limpar cache de threads expirados
//       for (const [key, cache] of this.threadCache.entries()) {
//         if (now - cache.timestamp > this.CACHE_TTL) {
//           this.threadCache.delete(key);
//           cleanedThreads++;
//         }
//       }

//       if (cleanedContacts > 0 || cleanedThreads > 0) {
//         this.logger.log(
//           `🧹 Cache limpo: ${cleanedContacts} contatos, ${cleanedThreads} threads`,
//         );
//       }
//     }, this.CACHE_TTL);
//   }

//   /**
//    * Gera chave única para cache
//    * Aplicando o princípio da Responsabilidade Única (SRP)
//    */
//   private generateCacheKey(phoneNumber: string, workspaceId: string): string {
//     return `${phoneNumber}:${workspaceId}`;
//   }

//   /**
//    * Gera chave única para cache de thread
//    * Aplicando o princípio da Responsabilidade Única (SRP)
//    */
//   private generateThreadCacheKey(contactId: string): string {
//     return `thread:${contactId}`;
//   }

//   /**
//    * Trata erros de criptografia (Bad MAC, chaves corrompidas, etc.)
//    * Identifica a sessão problemática e executa ações corretivas
//    *
//    * @param sessionId - ID da sessão com problema
//    * @param error - Erro de criptografia recebido
//    */
//   private async handleCryptographyError(
//     sessionId: string,
//     error: any,
//   ): Promise<void> {
//     try {
//       // 1. Identificar tipo de erro
//       const errorMessage =
//         error?.message || error?.toString() || 'Erro desconhecido';
//       const isBadMacError =
//         errorMessage.includes('Bad MAC') ||
//         errorMessage.includes('Bad MAC Error');
//       const isSessionNotFound = errorMessage.includes(
//         'No matching sessions found',
//       );
//       const isKeyError =
//         errorMessage.includes('key') || errorMessage.includes('crypto');

//       this.logger.error(
//         `🚨 ERRO DE CRIPTOGRAFIA DETECTADO na sessão ${sessionId}:`,
//         {
//           sessionId,
//           errorType: isBadMacError
//             ? 'BAD_MAC'
//             : isSessionNotFound
//               ? 'SESSION_NOT_FOUND'
//               : isKeyError
//                 ? 'KEY_ERROR'
//                 : 'UNKNOWN',
//           errorMessage,
//           timestamp: new Date().toISOString(),
//           stack: error?.stack,
//         },
//       );

//       // 2. Buscar informações da sessão no banco
//       const sessionInfo = await this.prisma.whatsappSession.findFirst({
//         where: { sessionId },
//         include: {
//           credential: {
//             include: {
//               workspace: true,
//               app: true,
//             },
//           },
//         },
//       });

//       if (!sessionInfo) {
//         this.logger.error(
//           `❌ Sessão ${sessionId} não encontrada no banco de dados`,
//         );
//         return;
//       }

//       // 3. Log detalhado da sessão problemática
//       this.logger.warn(`📋 SESSÃO PROBLEMÁTICA IDENTIFICADA:`, {
//         sessionId,
//         sessionName: sessionInfo.name,
//         phoneNumber: sessionInfo.phoneNumber,
//         status: sessionInfo.status,
//         isActive: sessionInfo.isActive,
//         workspaceId: sessionInfo.credential?.workspaceId,
//         workspaceName: sessionInfo.credential?.workspace?.name,
//         appId: sessionInfo.credential?.appId,
//         appName: sessionInfo.credential?.app?.name,
//         createdAt: sessionInfo.createdAt,
//         updatedAt: sessionInfo.updatedAt,
//         errorType: isBadMacError
//           ? 'BAD_MAC'
//           : isSessionNotFound
//             ? 'SESSION_NOT_FOUND'
//             : isKeyError
//               ? 'KEY_ERROR'
//               : 'UNKNOWN',
//       });

//       // 4. Executar ações corretivas baseadas no tipo de erro
//       if (isBadMacError || isKeyError) {
//       } else if (isSessionNotFound) {
//       } else {
//       }

//       // 5. Notificar sobre a sessão problemática
//       await this.notifySessionProblem(sessionId, sessionInfo, errorMessage);
//     } catch (handleError) {
//       this.logger.error(
//         `❌ Erro ao tratar erro de criptografia para sessão ${sessionId}:`,
//         {
//           originalError: error,
//           handleError: handleError.message,
//           sessionId,
//         },
//       );
//     }
//   }

//   /**
//    * Notifica sobre problema na sessão (pode ser expandido para webhooks, emails, etc.)
//    */
//   private async notifySessionProblem(
//     sessionId: string,
//     sessionInfo: any,
//     errorMessage: string,
//   ): Promise<void> {
//     try {
//       // Log estruturado para monitoramento
//       this.logger.warn(`🚨 ALERTA: Sessão WhatsApp com problema`, {
//         sessionId,
//         sessionName: sessionInfo.name,
//         phoneNumber: sessionInfo.phoneNumber,
//         workspaceName: sessionInfo.credential?.workspace?.name,
//         appName: sessionInfo.credential?.app?.name,
//         errorMessage,
//         timestamp: new Date().toISOString(),
//         actionRequired: 'Reconectar via QR Code ou código de pareamento',
//       });

//       // Aqui você pode adicionar notificações via:
//       // - Webhook para sistema de monitoramento
//       // - Email para administradores
//       // - Slack/Discord notifications
//       // - Dashboard alerts
//     } catch (error) {
//       this.logger.error(
//         `❌ Erro ao notificar problema da sessão ${sessionId}:`,
//         {
//           error: error.message,
//           sessionId,
//         },
//       );
//     }
//   }

//   /**
//    * Resetar/recrear uma sessão mantendo o mesmo ID
//    * Limpa as credenciais e reconecta como uma nova sessão
//    */
//   /**
//    * Atualiza o status da integração WhatsApp baseado no estado das sessões
//    */
//   private async updateCredentialStatus(credentialId: string): Promise<void> {
//     try {
//       // Removido log verboso de atualização de status

//       // Buscar todas as sessões da integração
//       const sessions = await this.prisma.whatsappSession.findMany({
//         where: { credentialId },
//         select: {
//           id: true,
//           sessionId: true,
//           isActive: true,
//           status: true,
//         },
//       });

//       // Removido log verboso de sessões encontradas

//       // Verificar se há pelo menos uma sessão ativa e conectada
//       const hasActiveConnectedSession = sessions.some(
//         (session) => session.isActive && session.status === 'CONNECTED',
//       );

//       const newStatus = hasActiveConnectedSession ? 'ACTIVE' : 'PENDING';

//       // Removido log verboso de novo status

//       // Atualizar o status da integração
//       await this.prisma.credential.update({
//         where: { id: credentialId },
//         data: {
//           status: newStatus,
//           updatedAt: new Date(),
//         },
//       });

//       // Removido log verboso de status atualizado
//     } catch (error) {
//       console.error('❌ Erro ao atualizar status da integração:', error);
//       this.logger.error(
//         `Erro ao atualizar status da integração ${credentialId}: ${error.message}`,
//       );
//     }
//   }

//   /**
//    * Sincroniza dados do WhatsApp quando a sessão está conectada e ativada
//    */
//   private async syncWhatsAppData(
//     sessionId: string,
//     credentialId: string,
//   ): Promise<void> {
//     try {
//       // Removido log verboso de sincronização

//       const activeSession = this.sessions.get(sessionId);
//       if (!activeSession?.socket) {
//         console.log('❌ Sessão não encontrada em memória para sincronização');
//         return;
//       }

//       // 1. Sincronizar contatos
//       const contacts = await activeSession.socket.getContacts();

//       // 2. Sincronizar chats
//       const chats = await activeSession.socket.getChats();

//       // 3. Sincronizar grupos
//       const groups = await activeSession.socket.getGroups();

//       // 4. Obter informações do usuário
//       const userInfo = activeSession.socket.user;

//       // 5. Atualizar status da sessão no banco
//       await this.prisma.whatsappSession.updateMany({
//         where: { sessionId },
//         data: {
//           status: 'CONNECTED',
//           isActive: true,
//           phoneNumber: userInfo?.id?.split(':')[0] || null,
//           updatedAt: new Date(),
//         },
//       });

//       // Removido log verboso de sincronização concluída
//     } catch (error) {
//       console.error(
//         '❌ Erro durante sincronização de dados do WhatsApp:',
//         error,
//       );
//       this.logger.error(
//         `Erro na sincronização para sessão ${sessionId}: ${error.message}`,
//       );
//     }
//   }

//   /**
//    * Executa o agente se disponível para processar a mensagem
//    * Aplicando o princípio da Responsabilidade Única (SRP)
//    */
//   private async executeAgentIfAvailable(
//     message: WebhookRequest,
//     credential: any,
//     contact: Contact,
//     threadId: string,
//   ): Promise<void> {
//     console.log('🎯 executeAgentIfAvailable INICIADO');
//     console.log('📋 Parâmetros recebidos:', {
//       messageText: message.content?.payload?.text?.substring(0, 50) + '...',
//       credentialId: credential.id,
//       credentialAgentId: credential.agentId,
//       contactId: contact.id,
//       threadId: threadId,
//     });

//     try {
//       // 1. Verificar se a integração possui um agente vinculado
//       if (!credential.agentId) {
//         this.logger.log(
//           `📋 Integração sem agente vinculado - não executando agente`,
//         );
//         return;
//       }

//       // 2. Buscar informações completas do agente
//       const agent = await this.prisma.agent.findUnique({
//         where: { id: credential.agentId },
//         include: {
//           model: {
//             include: {
//               provider: true,
//             },
//           },
//           workspace: true
//         },
//       });

//       if (!agent) {
//         this.logger.log(`📋 Agente não encontrado: ${credential.agentId}`);
//         return;
//       }

//       // 3. Verificar se o agente está ativo
//       if (agent.status !== 'ACTIVE') {
//         this.logger.log(
//           `📋 Agente não está ativo: ${agent.status} - não executando agente`,
//         );
//         return;
//       }

//       // 4. Verificar se a integração está ativa
//       if (credential.status !== 'ACTIVE') {
//         this.logger.log(
//           `📋 Integração não está ativa: ${credential.status} - não executando agente`,
//         );
//         return;
//       }

//       // 5. Verificar se é uma mensagem enviada ou recebida
//       const isMessageFromMe = message.metadata.fromMe;

//       // 6. Verificar se é uma mensagem textual válida
//       const messageText = message.content?.payload?.text || '';
//       const isNonTextualMessage =
//         messageText === '[Mensagem não textual]' ||
//         messageText === '' ||
//         !messageText.trim();

//       if (isNonTextualMessage) {
//         this.logger.log(
//           `🚫 Pulando execução do agente - mensagem não textual`,
//           {
//             agentId: agent.id,
//             agentName: agent.name,
//             messageId: message.metadata.messageId,
//             fromMe: isMessageFromMe,
//             messageText: messageText,
//           },
//         );
//         return;
//       }

//       // ✅ Permitir execução do agente para mensagens do dono do número
//       // 🚫 Mas evitar loop infinito verificando se é resposta do próprio agente
//       if (isMessageFromMe) {
//         // Verificar se a mensagem contém texto que indica ser resposta do agente
//         const isAgentResponse =
//           messageText.includes('🤖') ||
//           messageText.includes('Sou seu assistente') ||
//           messageText.includes('assistente especializado');

//         if (isAgentResponse) {
//           this.logger.log(
//             `🚫 Pulando execução do agente - detectada resposta do próprio agente`,
//             {
//               agentId: agent.id,
//               agentName: agent.name,
//               messageId: message.metadata.messageId,
//               fromMe: isMessageFromMe,
//               messagePreview: messageText.substring(0, 50) + '...',
//             },
//           );
//           return;
//         }

//         this.logger.log(
//           `✅ Permitindo execução do agente - mensagem do dono do número`,
//           {
//             agentId: agent.id,
//             agentName: agent.name,
//             messageId: message.metadata.messageId,
//             fromMe: isMessageFromMe,
//             messagePreview: messageText.substring(0, 50) + '...',
//           },
//         );
//       }

//       this.logger.log(`🤖 Iniciando execução automática do agente`, {
//         agentId: agent.id,
//         agentName: agent.name,
//         agentSlug: agent.slug,
//         contactId: contact.id,
//         contactName: contact.name,
//         threadId: threadId,
//         messageLength: message.content?.payload?.text?.length || 0,
//         fromMe: isMessageFromMe,
//         willExecuteAgent: true,
//       });

//       // 6. Executar agente no Agno
//       const agnoResponse = await this.agnoAgentService.executeAgent(
//         message.content?.payload?.text || '',
//         message.session_id,
//         agent,
//         contact.id,
//         credential.id,
//       );

//       if (agnoResponse) {
//         // 7. Enviar resposta do agente via WhatsApp
//         await this.sendAgentResponse(agnoResponse, credential, contact);

//         // 8. Salvar resposta do agente no dialog
//         await this.saveAgentResponseDialog(
//           agnoResponse,
//           threadId,
//           credential.id,
//         );

//         this.logger.log(`✅ Agente executado com sucesso`, {
//           agentId: agent.id,
//           agentName: agent.name,
//           responseLength: agnoResponse.content?.payload?.text?.length || 0,
//         });
//       } else {
//         this.logger.warn(`⚠️ Agente não retornou resposta`, {
//           agentId: agent.id,
//           agentName: agent.name,
//         });
//       }
//     } catch (error) {
//       this.logger.error('❌ Erro ao executar agente', {
//         error: error.message,
//         agentId: credential.agentId,
//         contactId: contact.id,
//         threadId: threadId,
//       });
//     }
//   }

//   /**
//    * Envia resposta do agente via WhatsApp
//    */
//   private async sendAgentResponse(
//     agnoResponse: AgnoResponse,
//     credential: any,
//     contact: Contact,
//   ): Promise<void> {
//     const maxRetries = 3;
//     const retryDelay = 2000; // 2 segundos

//     for (let attempt = 1; attempt <= maxRetries; attempt++) {
//       try {
//         const sessionId = agnoResponse.session_id;
//         const activeSession = this.sessions.get(sessionId);

//         if (!activeSession) {
//           this.logger.warn(
//             `Sessão não encontrada para enviar resposta: ${sessionId}`,
//           );
//           return;
//         }

//         const messageText = agnoResponse.content?.payload?.text || '';
//         if (!messageText.trim()) {
//           this.logger.warn(`Resposta do agente vazia`);
//           return;
//         }

//         // Buscar contato com canais incluídos
//         const contactWithChannels = await this.prisma.contact.findUnique({
//           where: { id: contact.id },
//           include: {
//             channels: {
//               where: {
//                 type: 'WHATSAPP',
//                 deletedAt: null,
//               },
//             },
//           },
//         });

//         if (!contactWithChannels?.channels?.[0]?.source) {
//           this.logger.warn(
//             `Canal WhatsApp não encontrado para contato: ${contact.id}`,
//           );
//           return;
//         }

//         // Verificar se a conexão está pronta
//         if (
//           !activeSession.socket.user ||
//           activeSession.socket.ws?.readyState !== 1
//         ) {
//           this.logger.warn('⚠️ Conexão não pronta, aguardando...', {
//             sessionId,
//             contactId: contact.id,
//             attempt,
//             readyState: activeSession.socket.ws?.readyState,
//           });

//           if (attempt < maxRetries) {
//             await new Promise((resolve) => setTimeout(resolve, retryDelay));
//             continue;
//           }
//         }

//         // Enviar mensagem via WhatsApp
//         await activeSession.socket.sendMessage(
//           `${contactWithChannels.channels[0].source}@s.whatsapp.net`,
//           { text: messageText },
//         );

//         this.logger.log(`📤 Resposta do agente enviada via WhatsApp`, {
//           contactId: contact.id,
//           messageLength: messageText.length,
//           attempt,
//         });
//         return; // Sucesso, sair do loop
//       } catch (error) {
//         this.logger.error('❌ Erro ao enviar resposta do agente via WhatsApp', {
//           error: error.message,
//           contactId: contact.id,
//           attempt,
//           maxRetries,
//         });

//         if (attempt < maxRetries) {
//           this.logger.log('🔄 Tentando novamente em 2 segundos...', {
//             sessionId: agnoResponse.session_id,
//             contactId: contact.id,
//             nextAttempt: attempt + 1,
//           });
//           await new Promise((resolve) => setTimeout(resolve, retryDelay));
//         } else {
//           this.logger.error(
//             '❌ Falha definitiva ao enviar resposta do agente',
//             {
//               sessionId: agnoResponse.session_id,
//               contactId: contact.id,
//               totalAttempts: maxRetries,
//             },
//           );
//         }
//       }
//     }
//   }

//   /**
//    * Salva resposta do agente no dialog
//    */
//   private async saveAgentResponseDialog(
//     agnoResponse: AgnoResponse,
//     threadId: string,
//     credentialId: string,
//   ): Promise<void> {
//     try {
//       const messageText = agnoResponse.content?.payload?.text || '';

//       const dialog = await this.prisma.dialog.create({
//         data: {
//           threadId: threadId,
//           sessionId: agnoResponse.session_id,
//           sender: {
//             entity: 'AGENT',
//             identifier: agnoResponse.metadata?.agentId || 'unknown',
//             app: 'AGENT',
//           },
//           destination: {
//             entity: 'CONTACT',
//             identifier: agnoResponse.metadata?.contactId || 'unknown',
//             app: 'WHATSAPP_API',
//           },
//           content: {
//             type: 'TEXT',
//             text: messageText,
//             payload: agnoResponse.content,
//           },
//           metadata: {
//             ...agnoResponse.metadata,
//             isAgentResponse: true,
//             timestamp: new Date().toISOString(),
//           },
//           timestamp: new Date(),
//         },
//       });

//       this.logger.log(`💾 Resposta do agente salva no dialog: ${dialog.id}`);
//     } catch (error) {
//       this.logger.error('Erro ao salvar resposta do agente no dialog', {
//         error: error.message,
//         threadId: threadId,
//       });
//     }
//   }

//   /**
//    * 🔍 Buscar sessão por ID
//    */
//   async findSessionById(id: string): Promise<any> {
//     try {
//       this.logger.log('🔄 Buscando sessão por ID:', id);

//       // Primeiro, tentar buscar por ID interno
//       let session = await this.prisma.whatsappSession.findUnique({
//         where: { id },
//         include: {
//           credential: {
//             select: {
//               id: true,
//               workspaceId: true,
//               name: true,
//             },
//           },
//         },
//       });

//       // Se não encontrar por ID interno, tentar por sessionId
//       if (!session) {
//         this.logger.log(
//           '🔄 Sessão não encontrada por ID interno, tentando por sessionId:',
//           id,
//         );
//         session = await this.prisma.whatsappSession.findFirst({
//           where: { sessionId: id },
//           include: {
//             credential: {
//               select: {
//                 id: true,
//                 workspaceId: true,
//                 name: true,
//               },
//             },
//           },
//         });
//       }

//       if (!session) {
//         this.logger.warn('❌ Sessão não encontrada por ID nem sessionId:', id);
//         return null;
//       }

//       this.logger.log('✅ Sessão encontrada:', {
//         id: session.id,
//         sessionId: session.sessionId,
//         name: session.name,
//         isActive: session.isActive,
//         credentialId: session.credentialId,
//       });

//       return {
//         id: session.id,
//         sessionId: session.sessionId,
//         name: session.name,
//         isActive: session.isActive,
//         status: session.status,
//         phoneNumber: session.phoneNumber,
//         credentialId: session.credentialId,
//         workspaceId: session.credential?.workspaceId,
//         createdAt: session.createdAt,
//         updatedAt: session.updatedAt,
//       };
//     } catch (error) {
//       this.logger.error('❌ Erro ao buscar sessão por ID:', error);
//       throw error;
//     }
//   }

//   /**
//    * ✏️ Atualizar sessão (método genérico)
//    */
//   async updateSession(id: string, updateData: any): Promise<any> {
//     try {
//       this.logger.log('🔄 Atualizando sessão:', { id, updateData });

//       const session = await this.prisma.whatsappSession.update({
//         where: { id },
//         data: updateData,
//         include: {
//           credential: {
//             select: {
//               id: true,
//               workspaceId: true,
//               name: true,
//             },
//           },
//         },
//       });

//       this.logger.log('✅ Sessão atualizada com sucesso:', {
//         id: session.id,
//         sessionId: session.sessionId,
//         name: session.name,
//         isActive: session.isActive,
//       });

//       return {
//         id: session.id,
//         sessionId: session.sessionId,
//         name: session.name,
//         isActive: session.isActive,
//         status: session.status,
//         phoneNumber: session.phoneNumber,
//         credentialId: session.credentialId,
//         workspaceId: session.credential?.workspaceId,
//         createdAt: session.createdAt,
//         updatedAt: session.updatedAt,
//       };
//     } catch (error) {
//       this.logger.error('❌ Erro ao atualizar sessão:', error);
//       throw error;
//     }
//   }
// }
