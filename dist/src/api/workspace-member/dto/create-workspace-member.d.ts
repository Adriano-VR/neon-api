export interface CreateWorkspaceMemberDto {
    workspaceId: string;
    profileId: string;
    role: 'ADMIN' | 'EDITOR' | 'VIEWER';
    status: 'ACTIVE' | 'PENDING' | 'SUSPENDED' | 'removed';
}
