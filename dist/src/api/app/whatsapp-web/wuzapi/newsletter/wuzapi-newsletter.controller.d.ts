import { NewsletterListResponse, WuzapiResponse } from '../types/wuzapi.types';
import { WuzapiNewsletterService } from './wuzapi-newsletter.service';
export declare class WuzapiNewsletterController {
    private readonly wuzapiNewsletterService;
    constructor(wuzapiNewsletterService: WuzapiNewsletterService);
    listNewsletters(userToken: string): Promise<WuzapiResponse<NewsletterListResponse>>;
}
