import { DeployerVercelService } from './deployer-vercel.service';
export declare class DeployerVercelController {
    private readonly deployerVercelService;
    constructor(deployerVercelService: DeployerVercelService);
    private handleValidationError;
    deployerWebhook(body: any): Promise<{
        message: string;
        deploymentId: string;
        status: string;
    } | {
        message: string;
        type: any;
    }>;
}
