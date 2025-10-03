import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { Profile } from '@prisma/client';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { GenericPrismaRepository } from '../repositories/prisma/generic-prisma-repository';
import { SupabaseModule } from '../supabase/supabase.module';
import { BillingModule } from '../api/billing/billing.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { NeonAuthService } from './neon-auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtAuthGuard } from './jwt.auth.guard';

@Module({
  imports: [PassportModule, PrismaModule, SupabaseModule, BillingModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    NeonAuthService,
    JwtStrategy,
    JwtAuthGuard,
    {
      provide: GenericPrismaRepository<Profile, 'Profile'>,
      useFactory: (prisma: PrismaService) =>
        new GenericPrismaRepository<Profile, 'Profile'>('Profile', prisma),
      inject: [PrismaService],
    },
  ],
  exports: [AuthService, JwtAuthGuard],
})
export class AuthModule {}
