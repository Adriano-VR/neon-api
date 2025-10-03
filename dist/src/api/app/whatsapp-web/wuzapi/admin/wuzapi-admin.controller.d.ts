import { CreateUserRequest, User, UserListResponse, WuzapiResponse } from '../types/wuzapi.types';
import { WuzapiAdminService } from './wuzapi-admin.service';
export declare class WuzapiAdminController {
    private readonly wuzapiAdminService;
    constructor(wuzapiAdminService: WuzapiAdminService);
    listUsers(adminToken: string): Promise<WuzapiResponse<UserListResponse[]>>;
    createUser(adminToken: string, createUserDto: CreateUserRequest): Promise<WuzapiResponse<User>>;
    deleteUser(adminToken: string, userId: string): Promise<WuzapiResponse<{
        id: string;
    }>>;
    deleteUserFull(adminToken: string, userId: string): Promise<WuzapiResponse<{
        id: string;
        jid: string;
        name: string;
    }>>;
}
