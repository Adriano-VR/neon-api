import { WorkspaceInviteService } from './workspace-invite.service';
export declare class WorkspaceInviteController {
    private readonly workspaceInviteService;
    constructor(workspaceInviteService: WorkspaceInviteService);
    getInviteByToken(params: any): Promise<{
        id: string;
        email: string;
        workspaceId: string;
        workspaceName: string;
        role: import("@prisma/client").$Enums.WorkspaceRole;
        message: string | null;
        inviterName: string;
        expiresAt: string;
        status: import("@prisma/client").$Enums.InviteStatus;
        workspace: {
            id: string;
            name: string;
            slug: string;
        };
    }>;
    acceptInvite(params: any, payload: any): Promise<{
        success: boolean;
        message: string;
        member: {
            id: string;
            role: import("@prisma/client").$Enums.WorkspaceRole;
            status: import("@prisma/client").$Enums.PermissionStatus;
        };
        workspace: {
            id: string;
            name: string;
            slug: string;
        };
    }>;
}
