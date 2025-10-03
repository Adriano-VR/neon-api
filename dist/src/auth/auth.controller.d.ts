import { SupabaseService } from 'src/supabase/supabase.service';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { OAuthCallbackDto } from './dto/oauth-callback.dto';
import { RegisterDto } from './dto/register.dto';
export declare class AuthController {
    private authService;
    private supabaseService;
    constructor(authService: AuthService, supabaseService: SupabaseService);
    register(registerDto: RegisterDto): Promise<{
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
                settings: import("@prisma/client/runtime/library").JsonValue;
                createdById: string | null;
            } | null;
        } & {
            id: string;
            name: string;
            email: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            settings: import("@prisma/client/runtime/library").JsonValue | null;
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
    login(loginDto: LoginDto): Promise<{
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
                settings: import("@prisma/client/runtime/library").JsonValue;
                createdById: string | null;
            } | null;
            id: string;
            name: string;
            email: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            settings: import("@prisma/client/runtime/library").JsonValue | null;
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
    getProfile(user: any): Promise<{
        id: string;
        name: string | null;
        createdAt: Date;
        isActive: boolean;
    }[]>;
    refreshApiKey(user: any): Promise<{
        apiKey: string;
        message: string;
    }>;
    refresh(body: {
        refreshToken: string;
    }): Promise<{
        access_token: string;
        refresh_token: string;
        user: {
            id: string;
            name: string;
            email: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            settings: import("@prisma/client/runtime/library").JsonValue | null;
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
    validateToken(body: {
        access_token: string;
    }): Promise<{
        valid: boolean;
        user: {
            id: string;
            name: string;
            email: string;
            createdAt: Date;
            role: import("@prisma/client").$Enums.Role;
            completedOnboarding: boolean;
        };
        message?: undefined;
    } | {
        valid: boolean;
        message: string;
        user?: undefined;
    }>;
    signInWithGoogle(body: {
        invite_token?: string;
    }): Promise<{
        url: string;
    }>;
    handleOAuthCallback(dto: OAuthCallbackDto): Promise<{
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
                settings: import("@prisma/client/runtime/library").JsonValue;
                createdById: string | null;
            } | null | undefined;
            id?: string | undefined;
            name?: string | undefined;
            email?: string | undefined;
            createdAt?: Date | undefined;
            updatedAt?: Date | undefined;
            deletedAt?: Date | null | undefined;
            settings?: import("@prisma/client/runtime/library").JsonValue | undefined;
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
    handleGoogleCallback(code: string, state?: string, inviteToken?: string): Promise<{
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
                settings: import("@prisma/client/runtime/library").JsonValue;
                createdById: string | null;
            } | null | undefined;
            id?: string | undefined;
            name?: string | undefined;
            email?: string | undefined;
            createdAt?: Date | undefined;
            updatedAt?: Date | undefined;
            deletedAt?: Date | null | undefined;
            settings?: import("@prisma/client/runtime/library").JsonValue | undefined;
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
    loginWithGoogleNeon(body: {
        accessToken: string;
    }): Promise<{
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
                settings: import("@prisma/client/runtime/library").JsonValue;
                createdById: string | null;
            } | null;
        };
    }>;
    connectGoogleAccount(user: any, body: {
        accessToken: string;
    }): Promise<{
        success: boolean;
        account: {
            id: any;
            provider: any;
            connectedAt: any;
        };
    }>;
    getGoogleAccessToken(user: any): Promise<{
        accessToken: any;
        expiresAt: any;
        scopes: any;
    }>;
}
