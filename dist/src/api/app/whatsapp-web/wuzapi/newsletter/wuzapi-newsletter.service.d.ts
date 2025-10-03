import { WuzapiApiService } from '../services/wuzapi-api.service';
import { NewsletterListResponse, WuzapiResponse } from '../types/wuzapi.types';
export declare class WuzapiNewsletterService {
    private readonly wuzapiApiService;
    private readonly logger;
    constructor(wuzapiApiService: WuzapiApiService);
    listNewsletters(userToken: string): Promise<WuzapiResponse<NewsletterListResponse>>;
}
