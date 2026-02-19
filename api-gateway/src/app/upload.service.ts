import { Injectable, BadRequestException } from '@nestjs/common';
import { config } from '@shop/shared';
import * as fs from 'fs/promises';
import * as path from 'path';

/** File shape from Multer (FileInterceptor) - avoids relying on global Express.Multer */
export interface MulterFile {
  buffer: Buffer;
  size: number;
  mimetype: string;
  originalname?: string;
  fieldname?: string;
  encoding?: string;
}

const ALLOWED_MIMES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
];
const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
};

@Injectable()
export class UploadService {
  /**
   * Saves avatar file to STORAGE_PATH and returns the public URL path.
   */
  async saveProfilePhoto(
    file: MulterFile,
    userId: number,
  ): Promise<string> {
    const storagePath = config<string>('STORAGE_PATH', './uploads');
    const maxSize = config<number>('MAX_FILE_SIZE', 10 * 1024 * 1024); // 10MB

    if (!file?.buffer?.length) {
      throw new BadRequestException('No file uploaded');
    }
    if (file.size > maxSize) {
      throw new BadRequestException(
        `File too large. Max size: ${Math.round(maxSize / 1024 / 1024)}MB`,
      );
    }
    const mime = file.mimetype?.toLowerCase();
    if (!mime || !ALLOWED_MIMES.includes(mime)) {
      throw new BadRequestException(
        `Invalid file type. Allowed: ${ALLOWED_MIMES.join(', ')}`,
      );
    }

    const ext = EXT_BY_MIME[mime] || 'jpg';
    const filename = `avatar-${userId}-${Date.now()}.${ext}`;
    const dir = path.isAbsolute(storagePath)
      ? storagePath
      : path.join(process.cwd(), storagePath);
    const filePath = path.join(dir, filename);

    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(filePath, file.buffer);

    // Return path under /api/uploads/ for static serving
    return `/api/uploads/${filename}`;
  }
}
