import { Module } from '@nestjs/common';
import { Tool } from '@prisma/client';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { ToolController } from './tool.controller';
import { ToolService } from './tool.service';

/**
 * Módulo para gerenciamento de tools
 * Implementa injeção de dependência e configuração de repositórios
 */
@Module({
  imports: [PrismaModule, QueryParserModule],
  controllers: [ToolController],
  providers: [
    ToolService,
    {
      provide: GenericRepositoryMethod<Tool>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<Tool, 'Tool'>('Tool', prisma, {
          agent: true,
        }),
      inject: [PrismaService],
    },
  ],
  exports: [ToolService],
})
export class ToolModule {}
