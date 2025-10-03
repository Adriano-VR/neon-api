import { DeploymentWebhookEvent } from './type';
export declare class DeployerVercelService {
    constructor();
    deployerWebhookVercel(body: DeploymentWebhookEvent): Promise<{
        message: string;
        deploymentId: string;
        status: string;
    } | {
        message: string;
        type: any;
    }>;
    private handleDeploymentCreated;
    private handleDeploymentReady;
    private handleDeploymentSucceeded;
    private handleDeploymentError;
    private handleDeploymentCanceled;
    private handleDeploymentPromoted;
    private handleDeploymentCleanup;
    private handleDeploymentCheckRerequested;
}
