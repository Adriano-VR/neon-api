import { ConfigService } from '@nestjs/config';
import { AxiosInstance, AxiosRequestConfig } from 'axios';
export declare class WuzapiApiService {
    private readonly configService;
    private readonly logger;
    private readonly axiosInstance;
    private readonly baseUrl;
    private readonly adminToken;
    constructor(configService: ConfigService);
    private setupInterceptors;
    get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>;
    post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>;
    put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>;
    delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>;
    setAuthToken(token: string): void;
    setAdminToken(token: string): void;
    clearAuthToken(): void;
    clearAdminToken(): void;
    getAxiosInstance(): AxiosInstance;
}
