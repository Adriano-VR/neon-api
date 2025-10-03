export declare class WhatsappSessionsController {
    constructor();
    findOne(id: string): Promise<{
        message: string;
        status: string;
        id: string;
    }>;
    update(id: string, updateData: {
        isActive?: boolean;
        [key: string]: any;
    }): Promise<{
        message: string;
        status: string;
        id: string;
        updateData: {
            [key: string]: any;
            isActive?: boolean;
        };
    }>;
    delete(id: string): Promise<{
        message: string;
        status: string;
        id: string;
    }>;
}
