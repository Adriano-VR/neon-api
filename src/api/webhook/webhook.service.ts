import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import axios from 'axios';
import { Agent } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { PrismaService } from '../../prisma/prisma.service';
import { RequestBodyWebhookType } from './dto/request-body-webhook';

@Injectable()
export class WebhookService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly agentRepository: GenericRepositoryMethod<Agent>,
  ) {}

  async handleWebhook(body: RequestBodyWebhookType) {
    //Funcao de Parse do body para o RequestBodyWebhookType(Dialog Format)

    if (!body.sender.app || !body.destination.app) {
      throw new BadRequestException('Origin and destination is required');
    }

    const senderApp = body.sender.app;
    const destinationApp = body.destination.app;
    console.log({ senderApp, destinationApp });

    //TODO:
    //Get Session

    //TODO:
    //Despachar o objeto de dialog para addDialog(Sync)

    //TODO: Se tem Agente, chamar o agente e enviar a resposta para o destino

    //TODO: fazer o parse da resposta do agente para o RequestBodyWebhookType(Dialog Format)

    //TODO: Enviar a resposta para o destino

    //TODO: despachar o objeto de dialog do agente para addDialog(Async)

    let response: RequestBodyWebhookType | null = null;

    switch (senderApp) {
      case 'WHATSAPP_WEB':
        response = this.handleWhatsappWebWebhook(body);

        //Todo:
        //Enviar a mensagem para o destionation do whatsapp com a resposta do agente

        break;

      case 'WEB_CHAT':
        response = await this.handleWebChatWebhook(body);
        break;

      case 'WHATSAPP_API':
        response = this.handleWhatsappApiWebhook(body);

        break;

      default:
        throw new BadRequestException(`App ${senderApp} not implemented`);
    }
    return response;
  }

  private handleWhatsappApiWebhook(body: RequestBodyWebhookType) {
    return body;
  }

  private async handleWebChatWebhook(body: RequestBodyWebhookType) {
    const senderApp = body.sender.app;
    const destinationApp = body.destination.app;
    const identifier = body.destination.identifier;

    if (senderApp == 'WEB_CHAT' && destinationApp == 'AGENT') {
      try {
        const agent: any = await this.agentRepository.findBySlug(identifier);

        const a: any = {
          id: agent.id,
          slug: 'default',
          name: agent.name,
          instructions: agent.instructions,
          currentModelId: agent.currentModelId,
          workspaceId: agent.workspaceId,
          // Adicionar campos necessários para o Agno
          provider:
            agent?.currentModel?.app?.slug
              ?.replace('-app', '')
              .replace('-', '') || 'zai', // Usar o provider correto
          model: agent?.currentModel?.slug?.includes('glm-4-5')
            ? 'glm-4.5'
            : agent?.currentModel?.slug || 'glm-4.5', // Usar o modelo correto
          api_key: agent?.currentModel?.app?.settings?.apiKey, // Usar a API key do app.settings
          base_url:
            agent?.currentModel?.app?.slug === 'zai'
              ? 'https://api.z.ai/api/paas/v4'
              : undefined,
        };

        if (!agent) {
          throw new NotFoundException('Agent not found');
        }

        return this.runAgent(body, a);
      } catch (error) {
        throw new NotFoundException('Agent not found');
      }
    }

    return body;
  }

  private handleWhatsappWebWebhook(body: RequestBodyWebhookType) {
    return body;
  }

  private async runAgent(body: RequestBodyWebhookType, agent: Agent) {
    try {
      const data = {
        ...body,
        agent: agent,
      };

      console.log('Corpo para o agente', data);

      const res = await axios.post(
        'http://localhost:8002/api/v1/credential/whatsapp/webhook',
        data,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );

      console.log({ res: res.data }, 'res.data.assistant');

      return res.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new BadRequestException(error.response?.data.message);
      }

      throw new BadRequestException(error.message);
    }

    return body;
  }
}
