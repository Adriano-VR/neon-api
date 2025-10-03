import { Module } from '@nestjs/common';
import { McpServer } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { McpServerController } from './mcp-server.controller';
import { PublicMcpServerController } from './public-mcp-server.controller';
import { McpServerService } from './mcp-server.service';

@Module({
  imports: [PrismaModule, QueryParserModule],
  controllers: [McpServerController, PublicMcpServerController],
  providers: [
    McpServerService,
    {
      provide: GenericRepositoryMethod<McpServer>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<McpServer, 'McpServer'>(
          'McpServer',
          prisma,
        ),
      inject: [PrismaService],
    },
  ],
  exports: [McpServerService],
})
export class McpServerModule {}
