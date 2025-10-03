import { Role } from '@prisma/client';
export interface OAuthUser {
    id: string;
    email?: string;
    user_metadata: {
        name?: string;
        avatar_url?: string;
        role?: string;
    };
    custom?: {
        role?: Role;
        organizationId?: string;
    };
}
export interface OAuthSession {
    access_token: string;
    refresh_token: string;
    expires_at?: number;
}
export declare class OAuthCallbackDto {
    user: OAuthUser;
    session: OAuthSession;
}
