import { AvatarResponse, CheckAvatarRequest, CheckUserRequest, CheckUserResponse, ContactsResponse, UserInfoResponse, UserPresenceRequest, WuzapiResponse } from '../types/wuzapi.types';
import { WuzapiUserService } from './wuzapi-user.service';
export declare class WuzapiUserController {
    private readonly wuzapiUserService;
    constructor(wuzapiUserService: WuzapiUserService);
    getUserInfo(userToken: string, checkUserDto: CheckUserRequest): Promise<WuzapiResponse<UserInfoResponse>>;
    checkUsers(userToken: string, checkUserDto: CheckUserRequest): Promise<WuzapiResponse<CheckUserResponse>>;
    setUserPresence(userToken: string, presenceDto: UserPresenceRequest): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    getUserAvatar(userToken: string, avatarDto: CheckAvatarRequest): Promise<AvatarResponse>;
    getContacts(userToken: string): Promise<WuzapiResponse<ContactsResponse>>;
}
