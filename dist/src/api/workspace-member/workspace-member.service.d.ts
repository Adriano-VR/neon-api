import { PrismaService } from '../../prisma/prisma.service';
import { EmailService } from '../../services/email.service';
import { CreateWorkspaceMemberDto } from './dto/create-workspace-member';
export declare class WorkspaceMemberService {
    private readonly prisma;
    private readonly emailService;
    constructor(prisma: PrismaService, emailService: EmailService);
    addMember(createDto: CreateWorkspaceMemberDto, currentUserId: string): Promise<{
        profile: {
            id: string;
            name: string;
            email: string;
            profilePicture: string | null;
        };
    } & {
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        status: import("@prisma/client").$Enums.PermissionStatus;
        role: import("@prisma/client").$Enums.WorkspaceRole;
        profileId: string;
    }>;
    getMembers(workspaceId: string, currentUserId: string): Promise<({
        profile: {
            id: string;
            name: string;
            email: string;
            profilePicture: string | null;
        };
    } & {
        id: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        status: import("@prisma/client").$Enums.PermissionStatus;
        role: import("@prisma/client").$Enums.WorkspaceRole;
        profileId: string;
    })[]>;
    removeMember(workspaceId: string, memberId: string, currentUserId: string): Promise<{
        message: string;
    }>;
    inviteMember(workspaceId: string, email: string, role: 'ADMIN' | 'EDITOR' | 'VIEWER', message?: string, currentUserId?: string): Promise<{
        member: {
            profile: {
                id: string;
                name: string;
                email: string;
                profilePicture: string | null;
            };
        } & {
            id: string;
            workspaceId: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            status: import("@prisma/client").$Enums.PermissionStatus;
            role: import("@prisma/client").$Enums.WorkspaceRole;
            profileId: string;
        };
        type: string;
        message: string;
        invite?: undefined;
    } | {
        invite: {
            id: string;
            email: string;
            workspaceId: string;
            createdAt: Date;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.InviteStatus;
            message: string | null;
            role: import("@prisma/client").$Enums.WorkspaceRole;
            token: string;
            expiresAt: Date;
            invitedById: string;
        };
        type: string;
        message: string;
        member?: undefined;
    }>;
    resendInvite(inviteId: string, currentUserId: string): Promise<{
        invite: {
            id: string;
            email: string;
            workspaceId: string;
            createdAt: Date;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.InviteStatus;
            message: string | null;
            role: import("@prisma/client").$Enums.WorkspaceRole;
            token: string;
            expiresAt: Date;
            invitedById: string;
        };
        message: string;
    }>;
    getPendingInvites(workspaceId: string, currentUserId: string): Promise<({
        invitedBy: {
            name: string;
            email: string;
        };
    } & {
        id: string;
        email: string;
        workspaceId: string;
        createdAt: Date;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.InviteStatus;
        message: string | null;
        role: import("@prisma/client").$Enums.WorkspaceRole;
        token: string;
        expiresAt: Date;
        invitedById: string;
    })[]>;
}
