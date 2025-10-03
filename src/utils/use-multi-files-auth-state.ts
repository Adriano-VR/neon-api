// import {
//   AuthenticationCreds,
//   AuthenticationState,
//   BufferJSON,
//   SignalDataTypeMap,
//   initAuthCreds,
// } from 'baileys';
// import { PrismaService } from '../prisma/prisma.service';

// /**
//  * Armazena o estado de autenticação completo no banco de dados.
//  * Salva apenas as credenciais no campo credentials da tabela WhatsappSession.
//  */
// export const useMultiFileAuthState = async (
//   sessionId: string,
//   prisma: PrismaService,
// ): Promise<{ state: AuthenticationState; saveCreds: () => Promise<void> }> => {
//   // Carrega creds do banco (WhatsappSession.credentials)
//   const loadCredsFromDb = async (): Promise<AuthenticationCreds | null> => {
//     try {
//       const session = await prisma.whatsappSession.findFirst({
//         where: { sessionId },
//         select: { credentialsWaha: true },
//       });

//       // Se não há sessão ou credenciais, retornar null
//       if (!session || !session.credentialsWaha) {
//         console.log('📱 Nenhuma credencial encontrada no banco');
//         return null;
//       }

//       // Verificar se as credenciais são válidas (não são undefined ou null)
//       if (session.credentialsWaha === undefined || session.credentialsWaha === null) {
//         console.log('📱 Credenciais são undefined/null no banco');
//         return null;
//       }

//       // Tentar fazer parse das credenciais
//       let revived: AuthenticationCreds;
//       try {
//         revived = JSON.parse(
//           JSON.stringify(session.credentialsWaha),
//           BufferJSON.reviver,
//         );
//       } catch (parseError) {
//         console.log(
//           '❌ Erro ao fazer parse das credenciais:',
//           parseError.message,
//         );
//         return null;
//       }

//       // Verificar se as credenciais têm dados válidos do Baileys
//       if (!revived || !revived.noiseKey || !revived.signedIdentityKey) {
//         console.log('📱 Credenciais inválidas (faltam dados essenciais)');
//         return null;
//       }

//       // Verificar se as credenciais não estão corrompidas ou expiradas
//       if (
//         !revived.me ||
//         !revived.signedIdentityKey.public ||
//         !revived.noiseKey.public
//       ) {
//         console.log('📱 Credenciais corrompidas ou incompletas');
//         return null;
//       }

//       // Removido log verboso de credenciais carregadas
//       return revived;
//     } catch (error) {
//       console.log('❌ Erro ao carregar credenciais do banco:', error.message);
//       return null;
//     }
//   };

//   const creds: AuthenticationCreds =
//     (await loadCredsFromDb()) || initAuthCreds();

//   return {
//     state: {
//       creds,
//       keys: {
//         get: async (type, ids) => {
//           // Para este caso, retornamos um objeto vazio pois não estamos salvando keys
//           // O Baileys funcionará apenas com as credenciais básicas
//           const data: { [_: string]: SignalDataTypeMap[typeof type] } = {};
//           return data;
//         },
//         set: async (data: any) => {
//           // Não salvamos as keys, apenas as credenciais são salvas
//           // Esta função é chamada pelo Baileys mas não precisamos implementar
//         },
//       },
//     },
//     saveCreds: async () => {
//       try {
//         // Persiste apenas creds no banco, em WhatsappSession.credentials
//         const jsonSafeCreds = JSON.parse(
//           JSON.stringify(creds, BufferJSON.replacer),
//         );

//         // Primeiro, verifica se a sessão existe
//         const existingSession = await prisma.whatsappSession.findFirst({
//           where: { sessionId },
//         });

//         if (existingSession) {
//           // Se existe, atualiza
//           await prisma.whatsappSession.updateMany({
//             where: { sessionId },
//             data: { credentialsWaha: jsonSafeCreds },
//           });
//           // Removido log verboso de credenciais atualizadas
//         } else {
//           // Se não existe, cria uma nova sessão
//           await prisma.whatsappSession.create({
//             data: {
//               sessionId,
//               name: 'WhatsApp Session',
//               status: 'CONNECTED' as any,
//               credentialsWaha: jsonSafeCreds,
//             },
//           });
//           console.log('📱 Nova sessão criada com credenciais');
//         }
//       } catch (error) {
//         console.error('❌ Erro ao salvar credenciais:', error.message);
//         // Não rejeita a promessa para não quebrar o fluxo do Baileys
//       }
//     },
//   };
// };
