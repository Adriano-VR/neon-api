import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Prisma, Profile } from '@prisma/client';
import { GenericPrismaRepository } from 'src/repositories/prisma/generic-prisma-repository';
import { SupabaseService } from 'src/supabase/supabase.service';
import { PrismaService } from '../prisma/prisma.service';
import { BillingService } from '../api/billing/billing.service';
import { NeonAuthService } from './neon-auth.service';
import { CreateApiKeyDto } from './dto/create-api-key.dto';
import { LoginDto } from './dto/login.dto';
import { OAuthCallbackDto } from './dto/oauth-callback.dto';
import { RegisterDto } from './dto/register.dto';
export declare class AuthService {
    private configService;
    private prisma;
    private jwtService;
    private profileRepository;
    private supabaseService;
    private billingService;
    private neonAuthService;
    constructor(configService: ConfigService, prisma: PrismaService, jwtService: JwtService, profileRepository: GenericPrismaRepository<Profile, 'Profile'>, supabaseService: SupabaseService, billingService: BillingService, neonAuthService: NeonAuthService);
    register(dto: RegisterDto): Promise<{
        access_token: string;
        user: ({
            workspaceSelected: {
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                slug: string;
                description: string | null;
                is_default: boolean;
                settings: Prisma.JsonValue;
                createdById: string | null;
            } | null;
        } & {
            id: string;
            name: string;
            email: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            settings: Prisma.JsonValue | null;
            rating: number;
            role: import("@prisma/client").$Enums.Role;
            profilePicture: string | null;
            completedOnboarding: boolean;
            displayName: string | null;
            gender: string | null;
            birthDate: Date | null;
            cpf: string | null;
            whatsapp: string | null;
            bio: string | null;
            emailConfirmed: boolean;
            username: string;
            workspaceSelectedId: string | null;
        }) | null;
        message: string;
    }>;
    login(dto: LoginDto): Promise<{
        access_token: string;
        refresh_token: string;
        user: {
            workspaceSelected: {
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                slug: string;
                description: string | null;
                is_default: boolean;
                settings: Prisma.JsonValue;
                createdById: string | null;
            } | null;
            id: string;
            name: string;
            email: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            settings: Prisma.JsonValue | null;
            rating: number;
            role: import("@prisma/client").$Enums.Role;
            profilePicture: string | null;
            completedOnboarding: boolean;
            displayName: string | null;
            gender: string | null;
            birthDate: Date | null;
            cpf: string | null;
            whatsapp: string | null;
            bio: string | null;
            emailConfirmed: boolean;
            username: string;
            workspaceSelectedId: string | null;
        };
    }>;
    signInWithGoogle(inviteToken?: string): Promise<{
        url: string;
    }>;
    handleOAuthCallback(dto: OAuthCallbackDto, inviteToken?: string): Promise<{
        access_token: string;
        refresh_token: string;
        user: {
            slug: string;
            workspaceSelected?: {
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                slug: string;
                description: string | null;
                is_default: boolean;
                settings: Prisma.JsonValue;
                createdById: string | null;
            } | null | undefined;
            id?: string | undefined;
            name?: string | undefined;
            email?: string | undefined;
            createdAt?: Date | undefined;
            updatedAt?: Date | undefined;
            deletedAt?: Date | null | undefined;
            settings?: Prisma.JsonValue | undefined;
            rating?: number | undefined;
            role?: import("@prisma/client").$Enums.Role | undefined;
            profilePicture?: string | null | undefined;
            completedOnboarding?: boolean | undefined;
            displayName?: string | null | undefined;
            gender?: string | null | undefined;
            birthDate?: Date | null | undefined;
            cpf?: string | null | undefined;
            whatsapp?: string | null | undefined;
            bio?: string | null | undefined;
            emailConfirmed?: boolean | undefined;
            username?: string | undefined;
            workspaceSelectedId?: string | null | undefined;
        };
        invite_token: string | undefined;
    }>;
    getProfile(userId: string): Promise<{
        id: string;
        name: string | null;
        createdAt: Date;
        isActive: boolean;
    }[]>;
    createApiKey(userId: string, createApiKeyDto: CreateApiKeyDto): Promise<{
        id: string;
        name: string | null;
        createdAt: Date;
        isActive: boolean;
        key: string;
    }>;
    refreshApiKey(userId: string): Promise<{
        apiKey: string;
        message: string;
    }>;
    validateToken(token: string): Promise<{
        id: string;
        name: string;
        email: string;
        createdAt: Date;
        role: import("@prisma/client").$Enums.Role;
        completedOnboarding: boolean;
    }>;
    refreshToken(refreshToken: string): Promise<{
        access_token: string;
        refresh_token: string;
        user: {
            id: string;
            name: string;
            email: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            settings: Prisma.JsonValue | null;
            rating: number;
            role: import("@prisma/client").$Enums.Role;
            profilePicture: string | null;
            completedOnboarding: boolean;
            displayName: string | null;
            gender: string | null;
            birthDate: Date | null;
            cpf: string | null;
            whatsapp: string | null;
            bio: string | null;
            emailConfirmed: boolean;
            username: string;
            workspaceSelectedId: string | null;
        };
    }>;
    validateApiKey(apiKey: string): Promise<{
        id: string;
        name: string;
    } | null>;
    validateUser(payload: any): Promise<{
        id: string;
        name: string;
        email: string;
    } | null>;
    loginWithGoogleNeon(accessToken: string): Promise<{
        access_token: string;
        refresh_token: string;
        user: {
            id: string;
            email: string;
            name: string;
            username: string;
            role: import("@prisma/client").$Enums.Role;
            completedOnboarding: boolean;
            workspaceSelected: {
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                slug: string;
                description: string | null;
                is_default: boolean;
                settings: Prisma.JsonValue;
                createdById: string | null;
            } | null;
        };
    }>;
    connectGoogleAccount(userId: string, accessToken: string): Promise<{
        success: boolean;
        account: {
            id: any;
            provider: any;
            connectedAt: any;
        };
    }>;
    getGoogleAccessToken(userId: string): Promise<{
        accessToken: any;
        expiresAt: any;
        scopes: any;
    }>;
}
