import { Response } from 'express';
import { ChatStreamingService } from './chat-streaming.service';
export declare class ChatStreamingController {
    private readonly chatStreamingService;
    constructor(chatStreamingService: ChatStreamingService);
    private handleValidationError;
    test(body: any, req: any, res: Response): Promise<void>;
}
