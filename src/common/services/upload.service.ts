import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);
  private s3Client: S3Client;

  constructor(private configService: ConfigService) {
    this.initializeS3Client();
  }

  private initializeS3Client() {
    const region = this.configService.get<string>('DO_SPACES_REGION', 'nyc3');
    const endpoint = this.configService.get<string>(
      'DO_SPACES_ENDPOINT',
      'https://nyc3.digitaloceanspaces.com',
    );
    const accessKeyId = this.configService.get<string>(
      'DO_SPACES_ACCESS_KEY_ID',
    );
    const secretAccessKey = this.configService.get<string>(
      'DO_SPACES_SECRET_ACCESS_KEY',
    );

    if (!accessKeyId || !secretAccessKey) {
      this.logger.error(
        '❌ [UploadService] Credenciais do Digital Ocean Spaces não configuradas',
      );
      throw new Error('Credenciais do Digital Ocean Spaces não configuradas');
    }

    this.s3Client = new S3Client({
      region,
      endpoint,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
      forcePathStyle: false,
    });

    this.logger.log('🚀 [UploadService] Cliente S3 inicializado com sucesso');
  }

  /**
   * Gera uma URL pré-assinada para upload direto
   */
  async generateUploadUrl(
    fileName: string,
    contentType: string,
    folder: string = 'profile-pictures',
    workspaceId?: string,
  ): Promise<{ uploadUrl: string; fileKey: string; publicUrl: string }> {
    try {
      const bucketName = this.configService.get<string>(
        'DO_SPACES_BUCKET_NAME',
        'supersquad',
      );
      const fileExtension = fileName.split('.').pop();
      const uniqueFileName = `${uuidv4()}.${fileExtension}`;

      // Organizar por workspace se fornecido
      const fileKey = workspaceId
        ? `${folder}/${workspaceId}/${uniqueFileName}`
        : `${folder}/${uniqueFileName}`;

      this.logger.log(
        `📤 [UploadService] Gerando URL de upload para: ${fileKey}`,
      );

      const command = new PutObjectCommand({
        Bucket: bucketName,
        Key: fileKey,
        ContentType: contentType,
        ACL: 'public-read',
      });

      const uploadUrl = await getSignedUrl(this.s3Client, command, {
        expiresIn: 3600,
      }); // 1 hora
      const publicUrl = `${this.configService.get<string>('DO_SPACES_ENDPOINT')}/${bucketName}/${fileKey}`;

      this.logger.log(
        `✅ [UploadService] URL de upload gerada com sucesso: ${fileKey}`,
      );

      return {
        uploadUrl,
        fileKey,
        publicUrl,
      };
    } catch (error) {
      this.logger.error(
        `❌ [UploadService] Erro ao gerar URL de upload: ${error.message}`,
      );
      throw new Error(`Erro ao gerar URL de upload: ${error.message}`);
    }
  }

  /**
   * Deleta um arquivo do bucket
   */
  async deleteFile(fileKey: string): Promise<void> {
    try {
      const bucketName = this.configService.get<string>(
        'DO_SPACES_BUCKET_NAME',
        'supersquad',
      );

      this.logger.log(`🗑️ [UploadService] Deletando arquivo: ${fileKey}`);

      const command = new DeleteObjectCommand({
        Bucket: bucketName,
        Key: fileKey,
      });

      await this.s3Client.send(command);

      this.logger.log(
        `✅ [UploadService] Arquivo deletado com sucesso: ${fileKey}`,
      );
    } catch (error) {
      this.logger.error(
        `❌ [UploadService] Erro ao deletar arquivo: ${error.message}`,
      );
      throw new Error(`Erro ao deletar arquivo: ${error.message}`);
    }
  }

  /**
   * Gera uma URL pré-assinada para download
   */
  async generateDownloadUrl(
    fileKey: string,
    expiresIn: number = 3600,
  ): Promise<string> {
    try {
      const bucketName = this.configService.get<string>(
        'DO_SPACES_BUCKET_NAME',
        'supersquad',
      );

      this.logger.log(
        `📥 [UploadService] Gerando URL de download para: ${fileKey}`,
      );

      const command = new GetObjectCommand({
        Bucket: bucketName,
        Key: fileKey,
      });

      const downloadUrl = await getSignedUrl(this.s3Client, command, {
        expiresIn,
      });

      this.logger.log(
        `✅ [UploadService] URL de download gerada com sucesso: ${fileKey}`,
      );

      return downloadUrl;
    } catch (error) {
      this.logger.error(
        `❌ [UploadService] Erro ao gerar URL de download: ${error.message}`,
      );
      throw new Error(`Erro ao gerar URL de download: ${error.message}`);
    }
  }

  /**
   * Extrai a chave do arquivo de uma URL pública
   */
  extractFileKeyFromUrl(url: string): string | null {
    try {
      const bucketName = this.configService.get<string>(
        'DO_SPACES_BUCKET_NAME',
        'supersquad',
      );
      const endpoint = this.configService.get<string>('DO_SPACES_ENDPOINT');

      const urlPattern = new RegExp(`${endpoint}/${bucketName}/(.+)`);
      const match = url.match(urlPattern);

      return match ? match[1] : null;
    } catch (error) {
      this.logger.error(
        `❌ [UploadService] Erro ao extrair chave do arquivo: ${error.message}`,
      );
      return null;
    }
  }

  /**
   * Faz upload direto de um arquivo para o bucket
   */
  async uploadFile(
    file: Express.Multer.File,
    folder: string = 'profile-pictures',
    workspaceId?: string,
  ): Promise<{ fileKey: string; publicUrl: string }> {
    try {
      const bucketName = this.configService.get<string>(
        'DO_SPACES_BUCKET_NAME',
        'supersquad',
      );
      const fileExtension = file.originalname.split('.').pop();
      const uniqueFileName = `${uuidv4()}.${fileExtension}`;

      // Organizar por workspace se fornecido
      const fileKey = workspaceId
        ? `${folder}/${workspaceId}/${uniqueFileName}`
        : `${folder}/${uniqueFileName}`;

      this.logger.log(
        `📤 [UploadService] Fazendo upload direto para: ${fileKey}`,
      );

      const command = new PutObjectCommand({
        Bucket: bucketName,
        Key: fileKey,
        Body: file.buffer,
        ContentType: file.mimetype,
        ACL: 'public-read',
      });

      await this.s3Client.send(command);

      const publicUrl = `${this.configService.get<string>('DO_SPACES_ENDPOINT')}/${bucketName}/${fileKey}`;

      this.logger.log(`✅ [UploadService] Upload direto concluído: ${fileKey}`);
      this.logger.log(`🌐 URL pública: ${publicUrl}`);

      return {
        fileKey,
        publicUrl,
      };
    } catch (error) {
      this.logger.error(
        `❌ [UploadService] Erro no upload direto: ${error.message}`,
      );
      throw new Error(`Erro no upload direto: ${error.message}`);
    }
  }

  /**
   * Upload de arquivo para base de conhecimento (vector storage)
   */
  async uploadKnowledgeFile(
    file: Express.Multer.File,
    workspaceId: string,
    vectorStorageId: string,
    fileName?: string,
  ): Promise<{ fileKey: string; publicUrl: string }> {
    try {
      const bucketName = this.configService.get<string>(
        'DO_SPACES_BUCKET_NAME',
        'supersquad',
      );
      const fileExtension = file.originalname.split('.').pop();
      const uniqueFileName = fileName
        ? `${fileName}.${fileExtension}`
        : `${uuidv4()}.${fileExtension}`;

      // Organizar por workspace e vector storage
      const fileKey = `knowledge/${workspaceId}/${vectorStorageId}/${uniqueFileName}`;

      this.logger.log(
        `📚 [UploadService] Fazendo upload de arquivo de conhecimento: ${fileKey}`,
      );

      const command = new PutObjectCommand({
        Bucket: bucketName,
        Key: fileKey,
        Body: file.buffer,
        ContentType: file.mimetype,
        ACL: 'public-read',
        Metadata: {
          'workspace-id': workspaceId,
          'vector-storage-id': vectorStorageId,
          'original-name': file.originalname,
          'file-size': file.size.toString(),
        },
      });

      await this.s3Client.send(command);

      const publicUrl = `${this.configService.get<string>('DO_SPACES_ENDPOINT')}/${bucketName}/${fileKey}`;

      this.logger.log(
        `✅ [UploadService] Upload de conhecimento concluído: ${fileKey}`,
      );
      this.logger.log(`🌐 URL pública: ${publicUrl}`);

      return {
        fileKey,
        publicUrl,
      };
    } catch (error) {
      this.logger.error(
        `❌ [UploadService] Erro no upload de conhecimento: ${error.message}`,
      );
      throw new Error(`Erro no upload de conhecimento: ${error.message}`);
    }
  }

  /**
   * Valida se um arquivo é uma imagem válida
   */
  validateImageFile(file: Express.Multer.File): boolean {
    const allowedMimeTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
    ];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!allowedMimeTypes.includes(file.mimetype)) {
      this.logger.warn(
        `⚠️ [UploadService] Tipo de arquivo não permitido: ${file.mimetype}`,
      );
      return false;
    }

    if (file.size > maxSize) {
      this.logger.warn(
        `⚠️ [UploadService] Arquivo muito grande: ${file.size} bytes`,
      );
      return false;
    }

    return true;
  }

  /**
   * Valida arquivos de conhecimento (PDF, DOC, DOCX, TXT, MD, CSV, JSON)
   */
  validateKnowledgeFile(file: Express.Multer.File): boolean {
    const allowedMimeTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'text/markdown',
      'text/csv',
      'application/json',
    ];
    const maxSize = 50 * 1024 * 1024; // 50MB

    if (!allowedMimeTypes.includes(file.mimetype)) {
      this.logger.warn(
        `⚠️ [UploadService] Tipo de arquivo de conhecimento não permitido: ${file.mimetype}`,
      );
      return false;
    }

    if (file.size > maxSize) {
      this.logger.warn(
        `⚠️ [UploadService] Arquivo de conhecimento muito grande: ${file.size} bytes`,
      );
      return false;
    }

    return true;
  }

  /**
   * Lista arquivos de um workspace específico
   */
  async listWorkspaceFiles(
    workspaceId: string,
    folder: string = 'knowledge',
  ): Promise<string[]> {
    try {
      const bucketName = this.configService.get<string>(
        'DO_SPACES_BUCKET_NAME',
        'supersquad',
      );

      this.logger.log(
        `📋 [UploadService] Listando arquivos do workspace: ${workspaceId}`,
      );

      // Implementar listagem de arquivos se necessário
      // Por enquanto, retorna array vazio
      return [];
    } catch (error) {
      this.logger.error(
        `❌ [UploadService] Erro ao listar arquivos do workspace: ${error.message}`,
      );
      throw new Error(`Erro ao listar arquivos do workspace: ${error.message}`);
    }
  }
}
