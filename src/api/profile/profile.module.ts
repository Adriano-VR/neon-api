import { Module } from '@nestjs/common';
import { ProfileController } from './profile.controller';
import { PublicProfileController } from './public-profile.controller';
import { ProfileService } from './profile.service';
import { PrismaService } from '../../prisma/prisma.service';
import { UploadService } from '../../common/services/upload.service';

@Module({
  controllers: [ProfileController, PublicProfileController],
  providers: [ProfileService, PrismaService, UploadService],
  exports: [ProfileService],
})
export class ProfileModule {}
