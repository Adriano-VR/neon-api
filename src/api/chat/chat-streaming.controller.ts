import {
    BadRequestException,
    Body,
    Controller,
    Post,
    Req,
    Res
} from '@nestjs/common';
import { Response } from 'express';
import { ZodError } from 'zod';
import { ChatStreamingService } from './chat-streaming.service';
import { InitStreamingDto } from './dto/init-streaming.dto';

@Controller('chat')

export class ChatStreamingController {
    constructor(private readonly chatStreamingService: ChatStreamingService) { }

    private handleValidationError(error: any): never {
        if (error instanceof ZodError) {
            throw new BadRequestException({
                message: 'Dados de entrada inválidos',
                errors: error.errors.map((err) => ({
                    field: err.path.join('.'),
                    message: err.message,
                })),
            });
        }
        throw error;
    }


    @Post('stream2')
    async test(
        @Body() body: any,
        @Req() req: any,
        @Res() res: Response,
    ) {

        try {
            const dto = InitStreamingDto.create(body);

            this.chatStreamingService.streamingAi(dto, res);
        } catch (error) {
            this.handleValidationError(error);
        }







    }
}
