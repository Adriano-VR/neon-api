import { Module } from '@nestjs/common';
import { ThreadMember } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { ThreadMemberController } from './thread-member.controller';
import { ThreadMemberService } from './thread-member.service';

@Module({
  imports: [PrismaModule, QueryParserModule],
  controllers: [ThreadMemberController],
  providers: [
    ThreadMemberService,
    {
      provide: GenericRepositoryMethod<ThreadMember>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<ThreadMember, 'ThreadMember'>(
          'ThreadMember',
          prisma,
        ),
      inject: [PrismaService],
    },
  ],
  exports: [ThreadMemberService],
})
export class ThreadMemberModule {}
