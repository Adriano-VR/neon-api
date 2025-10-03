import { WorkspaceMemberService } from './workspace-member.service';
export declare class WorkspaceMemberController {
    private readonly workspaceMemberService;
    constructor(workspaceMemberService: WorkspaceMemberService);
    addMember(params: any, body: any, payload: any): Promise<{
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
    getMembers(params: any, payload: any): Promise<({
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
    removeMember(params: any, payload: any): Promise<{
        message: string;
    }>;
    getPendingInvites(params: any, payload: any): Promise<({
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
    inviteMember(params: any, body: any, payload: any): Promise<{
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
    resendInvite(params: any, payload: any): Promise<{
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
}
