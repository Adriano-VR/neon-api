import { ConfigService } from '@nestjs/config';
export interface EmailInviteData {
    email: string;
    workspaceName: string;
    inviterName: string;
    inviteUrl: string;
    role: string;
    message?: string;
}
export declare class EmailService {
    private readonly configService;
    private readonly logger;
    private readonly brevoApiKey;
    private readonly senderEmail;
    private readonly senderName;
    private readonly frontendUrl;
    constructor(configService: ConfigService);
    sendWorkspaceInvite(inviteData: EmailInviteData): Promise<boolean>;
    private generateInviteEmailHtml;
    private generateInviteEmailText;
    private getRoleText;
}
