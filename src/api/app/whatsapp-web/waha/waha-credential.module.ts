import { Module } from '@nestjs/common';
import { PrismaModule } from '../../../../prisma/prisma.module';
import { WahaIntegrationController } from './waha-credential.controller';
import { WahaIntegrationService } from './waha-credential.service';
import { WahaMessageController } from './waha-message.controller';
import { WahaMessageService } from './waha-message.service';
import { WahaProfileController } from './waha-profile.controller';
import { WahaProfileService } from './waha-profile.service';
import { WahaQrController } from './waha-qr.controller';
import { WahaQrService } from './waha-qr.service';
import { WahaSessionController } from './waha-session.controller';
import { WahaSessionService } from './waha-session.service';

@Module({
  imports: [PrismaModule],
  controllers: [
    WahaIntegrationController,
    WahaSessionController,
    WahaMessageController,
    WahaProfileController,
    WahaQrController,
  ],
  providers: [
    WahaIntegrationService,
    WahaQrService,
    WahaSessionService,
    WahaMessageService,
    WahaProfileService,
  ],
  exports: [
    WahaIntegrationService,
    WahaQrService,
    WahaSessionService,
    WahaMessageService,
    WahaProfileService,
  ],
})
export class WahaIntegrationModule {}
