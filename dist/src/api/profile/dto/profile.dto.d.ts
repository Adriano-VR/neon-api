import { Role } from '@prisma/client';
export declare class CreateProfileDto {
    name: string;
    email: string;
    role?: Role;
    profilePicture?: string;
    displayName?: string;
    gender?: string;
    birthDate?: string;
    cpf?: string;
    whatsapp?: string;
    bio?: string;
    jobTitle?: string;
    settings?: Record<string, any>;
}
export declare class UpdateProfileDto {
    name?: string;
    email?: string;
    role?: Role;
    profilePicture?: string;
    displayName?: string;
    gender?: string;
    birthDate?: string;
    cpf?: string;
    whatsapp?: string;
    bio?: string;
    jobTitle?: string;
    settings?: Record<string, any>;
    completedOnboarding?: boolean;
}
export declare class ProfileResponseDto {
    id: string;
    name: string;
    email: string;
    username: string;
    role: Role;
    profilePicture?: string;
    displayName?: string;
    gender?: string;
    birthDate?: Date;
    cpf?: string;
    whatsapp?: string;
    bio?: string;
    emailConfirmed: boolean;
    jobTitle?: string;
    workspaceSelectedId?: string;
    settings?: Record<string, any>;
    completedOnboarding: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare class ProfileStatsDto {
    dreams: number;
    goals: number;
    habits: number;
    healthMetrics: number;
    incomeSources: number;
    savedContents: number;
    communityConnections: number;
}
