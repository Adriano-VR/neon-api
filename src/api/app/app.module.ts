import { Module } from '@nestjs/common';
import { App as AppModel } from 'prisma/types';
import { GenericRepositoryMethod } from 'src/repositories/generic-repositorie-methods';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryParserModule } from '../../query-parser/query-parser.module';
import { AppsController } from './app.controller';
import { AppsService } from './app.service';
import { WahaIntegrationModule } from './whatsapp-web/waha/waha-credential.module';

import { ContactModule } from '../contact/contact.module';
import { DialogModule } from '../dialog/dialog.module';
import { ThreadModule } from '../thread/thread.module';
import { WuzapiModule } from './whatsapp-web/wuzapi/wuzapi.module';

@Module({
  imports: [PrismaModule, QueryParserModule, WahaIntegrationModule, WuzapiModule, ThreadModule, ContactModule, DialogModule],
  controllers: [AppsController],
  providers: [
    AppsService,
    {
      provide: GenericRepositoryMethod<AppModel>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<AppModel, 'App'>('App', prisma),
      inject: [PrismaService],
    },
  ],
  exports: [AppsService],
})
export class AppsModule { }
