import { Module } from '@nestjs/common';
import { Project } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { ProjectController } from './project.controller';
import { ProjectService } from './project.service';

@Module({
  imports: [PrismaModule, QueryParserModule],
  controllers: [ProjectController],
  providers: [
    ProjectService,
    {
      provide: GenericRepositoryMethod<Project>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<Project, 'Project'>('Project', prisma),
      inject: [PrismaService],
    },
  ],
  exports: [ProjectService],
})
export class ProjectModule {}
