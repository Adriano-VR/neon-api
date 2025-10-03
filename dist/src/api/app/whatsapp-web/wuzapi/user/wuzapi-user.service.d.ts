import { WuzapiApiService } from '../services/wuzapi-api.service';
import { AvatarResponse, CheckAvatarRequest, CheckUserRequest, CheckUserResponse, ContactsResponse, UserInfoResponse, UserPresenceRequest, WuzapiResponse } from '../types/wuzapi.types';
export declare class WuzapiUserService {
    private readonly wuzapiApiService;
    private readonly logger;
    constructor(wuzapiApiService: WuzapiApiService);
    getUserInfo(userToken: string, checkData: CheckUserRequest): Promise<WuzapiResponse<UserInfoResponse>>;
    checkUsers(userToken: string, checkData: CheckUserRequest): Promise<WuzapiResponse<CheckUserResponse>>;
    setUserPresence(userToken: string, presenceData: UserPresenceRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    getUserAvatar(userToken: string, avatarData: CheckAvatarRequest): Promise<AvatarResponse>;
    getContacts(userToken: string): Promise<WuzapiResponse<ContactsResponse>>;
}
