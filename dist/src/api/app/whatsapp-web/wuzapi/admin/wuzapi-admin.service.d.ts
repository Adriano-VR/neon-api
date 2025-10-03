import { WuzapiApiService } from '../services/wuzapi-api.service';
import { CreateUserRequest, User, UserListResponse, WuzapiResponse } from '../types/wuzapi.types';
export declare class WuzapiAdminService {
    private readonly wuzapiApiService;
    private readonly logger;
    constructor(wuzapiApiService: WuzapiApiService);
    listUsers(adminToken: string): Promise<WuzapiResponse<UserListResponse[]>>;
    createUser(adminToken: string, userData: CreateUserRequest): Promise<WuzapiResponse<User>>;
    deleteUser(adminToken: string, userId: string): Promise<WuzapiResponse<{
        id: string;
    }>>;
    deleteUserFull(adminToken: string, userId: string): Promise<WuzapiResponse<{
        id: string;
        jid: string;
        name: string;
    }>>;
}
