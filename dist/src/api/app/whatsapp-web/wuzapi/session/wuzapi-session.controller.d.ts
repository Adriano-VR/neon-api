import { ConnectRequest, ConnectResponse, PairphoneRequest, PairphoneResponse, ProxyConfigRequest, QrCodeResponse, S3ConfigRequest, S3ConfigResponse, SessionStatusResponse, WuzapiResponse } from '../types/wuzapi.types';
import { WuzapiSessionService } from './wuzapi-session.service';
export declare class WuzapiSessionController {
    private readonly wuzapiSessionService;
    constructor(wuzapiSessionService: WuzapiSessionService);
    connect(userToken: string, connectDto: ConnectRequest): Promise<WuzapiResponse<ConnectResponse>>;
    disconnect(userToken: string): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    logout(userToken: string): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    getStatus(userToken: string): Promise<WuzapiResponse<SessionStatusResponse>>;
    getPairPhone(userToken: string, pairPhoneDto: PairphoneRequest): Promise<WuzapiResponse<PairphoneResponse>>;
    getQrCode(userToken: string): Promise<WuzapiResponse<QrCodeResponse>>;
    setProxy(userToken: string, proxyDto: ProxyConfigRequest): Promise<WuzapiResponse<{
        Details: string;
        ProxyURL: string;
    }>>;
    setS3Config(userToken: string, s3ConfigDto: S3ConfigRequest): Promise<WuzapiResponse<{
        Details: string;
        Enabled: boolean;
    }>>;
    getS3Config(userToken: string): Promise<WuzapiResponse<S3ConfigResponse>>;
    deleteS3Config(userToken: string): Promise<WuzapiResponse<{
        Details: string;
    }>>;
    testS3Connection(userToken: string): Promise<WuzapiResponse<{
        Details: string;
        Bucket: string;
        Region: string;
    }>>;
}
