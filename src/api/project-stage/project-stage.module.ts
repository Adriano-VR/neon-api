import { Module } from '@nestjs/common';
import { ProjectStage } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { ProjectStageController } from './project-stage.controller';
import { ProjectStageService } from './project-stage.service';

@Module({
  imports: [PrismaModule, QueryParserModule],
  controllers: [ProjectStageController],
  providers: [
    ProjectStageService,
    {
      provide: GenericRepositoryMethod<ProjectStage>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<ProjectStage, 'ProjectStage'>(
          'ProjectStage',
          prisma,
        ),
      inject: [PrismaService],
    },
  ],
  exports: [ProjectStageService],
})
export class ProjectStageModule {}
