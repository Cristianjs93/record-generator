import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { env } from '../../../config/env.config';
import { AppError } from '../../../common/errors/app.error';
import { createModuleLogger } from '../../../utils/logger.factory';

const logger = createModuleLogger('s3-service');

export class S3Service {
  private readonly client: S3Client | null;
  private readonly bucket: string | undefined;
  private readonly useLocalFallback: boolean;

  constructor() {
    this.bucket = env.AWS_S3_BUCKET;
    this.useLocalFallback = !env.AWS_ACCESS_KEY_ID || !env.AWS_SECRET_ACCESS_KEY || !this.bucket;

    if (this.useLocalFallback) {
      logger.warn('S3 credentials not configured — using in-memory storage fallback');
      this.client = null;
    } else {
      this.client = new S3Client({
        region: env.AWS_REGION,
        credentials: {
          accessKeyId: env.AWS_ACCESS_KEY_ID!,
          secretAccessKey: env.AWS_SECRET_ACCESS_KEY!,
        },
      });
    }
  }

  private localStore = new Map<string, Buffer>();

  async uploadFile(key: string, body: Buffer, contentType: string): Promise<string> {
    if (this.useLocalFallback || !this.client || !this.bucket) {
      this.localStore.set(key, body);
      logger.info('File stored locally (dev fallback)', { key, size: body.length });
      return key;
    }

    try {
      await this.client.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: body,
          ContentType: contentType,
        })
      );
      logger.info('File uploaded to S3', { key, bucket: this.bucket });
      return key;
    } catch (error) {
      logger.error('S3 upload failed', { key, error: String(error) });
      throw new AppError('Failed to upload file to storage', 500, 'S3_UPLOAD_ERROR');
    }
  }

  async getFile(key: string): Promise<Buffer> {
    if (this.useLocalFallback || !this.client || !this.bucket) {
      const data = this.localStore.get(key);
      if (!data) {
        throw new AppError('File not found in local storage', 404, 'FILE_NOT_FOUND');
      }
      return data;
    }

    try {
      const response = await this.client.send(
        new GetObjectCommand({ Bucket: this.bucket, Key: key })
      );
      const stream = response.Body;
      if (!stream) {
        throw new AppError('Empty file from S3', 500, 'S3_READ_ERROR');
      }

      const chunks: Uint8Array[] = [];
      for await (const chunk of stream as AsyncIterable<Uint8Array>) {
        chunks.push(chunk);
      }
      return Buffer.concat(chunks);
    } catch (error) {
      logger.error('S3 read failed', { key, error: String(error) });
      throw new AppError('Failed to read file from storage', 500, 'S3_READ_ERROR');
    }
  }
}

export const s3Service = new S3Service();
