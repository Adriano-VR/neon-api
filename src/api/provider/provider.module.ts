import { Module } from '@nestjs/common';
import { Provider } from '@prisma/client';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { ProviderController } from './provider.controller';
import { ProviderService } from './provider.service';

@Module({
  imports: [PrismaModule, QueryParserModule],
  controllers: [ProviderController],
  providers: [
    ProviderService,
    {
      provide: GenericRepositoryMethod<Provider>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<Provider, 'Provider'>('Provider', prisma),
      inject: [PrismaService],
    },
  ],
  exports: [ProviderService],
})
export class ProviderModule {}
