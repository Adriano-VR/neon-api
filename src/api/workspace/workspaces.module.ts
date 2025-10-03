import { Module } from '@nestjs/common';
import { Workspace } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { WorkspacesController } from './workspaces.controller';
import { WorkspacesService } from './workspaces.service';

@Module({
  imports: [PrismaModule, QueryParserModule],
  controllers: [WorkspacesController],
  providers: [
    WorkspacesService,
    {
      provide: GenericRepositoryMethod<Workspace>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<Workspace, 'Workspace'>(
          'Workspace',
          prisma,
          {
            members: true,
          },
        ),
      inject: [PrismaService],
    },
  ],
  exports: [WorkspacesService],
})
export class WorkspacesModule {}
