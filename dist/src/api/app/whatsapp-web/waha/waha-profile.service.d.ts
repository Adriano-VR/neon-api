export declare class WahaProfileService {
    private readonly logger;
    private readonly axiosInstance;
    constructor();
    getProfile(sessionId: string): Promise<any>;
    updatePushName(sessionId: string, pushName: string): Promise<any>;
    updateBusinessProfile(sessionId: string, businessProfile: any): Promise<any>;
    updateProfilePicture(sessionId: string, image: string, type?: string): Promise<any>;
    getProfilePicture(sessionId: string): Promise<any>;
    createStatus(sessionId: string, type: string, content: any): Promise<any>;
    getStatus(sessionId: string): Promise<any>;
    createContact(sessionId: string, contact: any): Promise<any>;
    getContacts(sessionId: string): Promise<any>;
    getContact(sessionId: string, contactId: string): Promise<any>;
    updateContact(sessionId: string, contactId: string, contact: any): Promise<any>;
    createChat(sessionId: string, chat: any): Promise<any>;
    getChats(sessionId: string): Promise<any>;
    getChat(sessionId: string, chatId: string): Promise<any>;
    getLabels(sessionId: string): Promise<any>;
    createLabel(sessionId: string, label: any): Promise<any>;
    updateLabel(sessionId: string, labelId: string, label: any): Promise<any>;
    deleteLabel(sessionId: string, labelId: string): Promise<any>;
    getCalls(sessionId: string): Promise<any>;
    makeCall(sessionId: string, callData: any): Promise<any>;
    endCall(sessionId: string, callId: string): Promise<any>;
}
