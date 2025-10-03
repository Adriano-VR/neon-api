import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

/**
 * 🎯 Service base para chamadas HTTP para a API WuzAPI
 *
 * Este service centraliza todas as chamadas HTTP para o WuzAPI,
 * incluindo configuração de headers, interceptors e tratamento de erros.
 */
@Injectable()
export class WuzapiApiService {
  private readonly logger = new Logger(WuzapiApiService.name);
  private readonly axiosInstance: AxiosInstance;
  private readonly baseUrl: string;
  private readonly adminToken: string;

  constructor(private readonly configService: ConfigService) {
    const wuzapiUrl = this.configService.get<string>('WUZAPI_URL');
    const wuzapiAdminToken =
      this.configService.get<string>('WUZAPI_ADMIN_TOKEN');

    if (!wuzapiUrl) {
      throw new Error('WUZAPI_URL environment variable is not defined');
    }

    if (!wuzapiAdminToken) {
      throw new Error('WUZAPI_ADMIN_TOKEN environment variable is not defined');
    }

    this.baseUrl = wuzapiUrl;
    this.adminToken = wuzapiAdminToken;

    this.axiosInstance = axios.create({
      baseURL: this.baseUrl,
      timeout: 60000, // Aumentado para 60 segundos
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  /**
   * Configura interceptors para logging e tratamento de erros
   */
  private setupInterceptors(): void {
    // Request interceptor
    this.axiosInstance.interceptors.request.use(
      (config) => {
        this.logger.debug(
          `Making ${config.method?.toUpperCase()} request to ${config.url}`,
        );
        return config;
      },
      (error) => {
        this.logger.error('Request interceptor error:', error);
        return Promise.reject(error);
      },
    );

    // Response interceptor
    this.axiosInstance.interceptors.response.use(
      (response) => {
        this.logger.debug(
          `Response received: ${response.status} ${response.statusText}`,
        );
        return response;
      },
      (error) => {
        this.logger.error('Response error:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          url: error.config?.url,
        });
        return Promise.reject(error);
      },
    );
  }

  /**
   * Executa uma requisição GET
   */
  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.axiosInstance.get(
      url,
      config,
    );
    return response.data;
  }

  /**
   * Executa uma requisição POST
   */
  async post<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response: AxiosResponse<T> = await this.axiosInstance.post(
      url,
      data,
      config,
    );
    return response.data;
  }

  /**
   * Executa uma requisição PUT
   */
  async put<T = any>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response: AxiosResponse<T> = await this.axiosInstance.put(
      url,
      data,
      config,
    );
    return response.data;
  }

  /**
   * Executa uma requisição DELETE
   */
  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.axiosInstance.delete(
      url,
      config,
    );
    return response.data;
  }

  /**
   * Adiciona token de autenticação ao header
   */
  setAuthToken(token: string): void {
    console.log('setando o token...', token);
    this.axiosInstance.defaults.headers.common['token'] = token;
  }

  /**
   * Adiciona token de admin ao header
   */
  setAdminToken(token: string): void {
    this.axiosInstance.defaults.headers.common['authorization'] =
      this.adminToken;
  }

  /**
   * Remove token de autenticação
   */
  clearAuthToken(): void {
    delete this.axiosInstance.defaults.headers.common['token'];
  }

  /**
   * Remove token de admin
   */
  clearAdminToken(): void {
    delete this.axiosInstance.defaults.headers.common['authorization'];
  }

  /**
   * Obtém a instância do axios para uso direto quando necessário
   */
  getAxiosInstance(): AxiosInstance {
    return this.axiosInstance;
  }
}
