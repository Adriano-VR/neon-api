import {
    BadRequestException,
    Body,
    Controller,
    Post
} from '@nestjs/common';
import { ZodError } from 'zod';
import { DeployerVercelService } from './deployer-vercel.service';

/**
 * Controller para gerenciamento de agentes
 * Implementa validação Zod em todos os endpoints
 */
@Controller('agents')
export class DeployerVercelController {
    constructor(private readonly deployerVercelService: DeployerVercelService) { }

    /**
     * Método helper para tratar erros de validação Zod
     * Implementa o princípio DRY (Don't Repeat Yourself)
     */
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


    @Post('deployer-agent/webhook')
    async deployerWebhook(@Body() body: any) {
        return this.deployerVercelService.deployerWebhookVercel(body);
    }

}
