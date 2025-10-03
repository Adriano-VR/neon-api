import { Body, Controller, Post } from '@nestjs/common';
import { ZodValidationPipe } from 'nestjs-zod';
import {
  RequestBodyWebhookSchema,
  RequestBodyWebhookType,
} from './dto/request-body-webhook';
import { WebhookService } from './webhook.service';

@Controller()
export class WebhookController {
  constructor(private readonly webhookService: WebhookService) {}

  @Post('webhook')
  async handleWebhook(
    @Body(new ZodValidationPipe(RequestBodyWebhookSchema))
    body: RequestBodyWebhookType,
  ) {
    return this.webhookService.handleWebhook(body);
  }
}
