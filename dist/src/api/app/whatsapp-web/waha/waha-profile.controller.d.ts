import { WahaProfileService } from './waha-profile.service';
export declare class WahaProfileController {
    private readonly wahaProfileService;
    constructor(wahaProfileService: WahaProfileService);
    getProfile(sessionId: string): Promise<any>;
    updatePushName(sessionId: string, body: {
        pushName: string;
    }): Promise<any>;
    updateBusinessProfile(sessionId: string, body: {
        businessProfile: any;
    }): Promise<any>;
    updateProfilePicture(sessionId: string, body: {
        image: string;
        type?: string;
    }): Promise<any>;
    getProfilePicture(sessionId: string): Promise<any>;
    createStatus(sessionId: string, body: {
        type: string;
        content: any;
    }): Promise<any>;
    getStatus(sessionId: string): Promise<any>;
    createContact(sessionId: string, body: {
        contact: any;
    }): Promise<any>;
    getContacts(sessionId: string): Promise<any>;
    getContact(sessionId: string, contactId: string): Promise<any>;
    updateContact(sessionId: string, contactId: string, body: {
        contact: any;
    }): Promise<any>;
    createChat(sessionId: string, body: {
        chat: any;
    }): Promise<any>;
    getChats(sessionId: string): Promise<any>;
    getChat(sessionId: string, chatId: string): Promise<any>;
}
