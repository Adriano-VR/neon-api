import { PrismaService } from 'src/prisma/prisma.service';
export declare class WorkspaceInviteService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getInviteByToken(token: string): Promise<{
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
    acceptInvite(token: string, currentUserId: string): Promise<{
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
