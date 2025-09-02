import * as fs from 'fs/promises';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../../config';
import { logger } from '../../utils/logger';

export class FileStorage {
  private uploadPath: string;
  
  constructor() {
    this.uploadPath = config.storage.path;
    this.ensureUploadDirectory();
  }
  
  private async ensureUploadDirectory(): Promise<void> {
    try {
      await fs.access(this.uploadPath);
    } catch {
      await fs.mkdir(this.uploadPath, { recursive: true });
      logger.info(`Created upload directory: ${this.uploadPath}`);
    }
  }
  
  async saveFile(buffer: Buffer, originalName: string, mimeType: string): Promise<string> {
    const fileId = uuidv4();
    const extension = path.extname(originalName);
    const filename = `${fileId}${extension}`;
    const filePath = path.join(this.uploadPath, filename);
    
    try {
      await fs.writeFile(filePath, buffer);
      logger.info(`File saved: ${filename}`);
      return filePath;
    } catch (error) {
      logger.error(`Error saving file ${filename}:`, error);
      throw new Error('Failed to save file');
    }
  }
  
  async getFile(filePath: string): Promise<Buffer> {
    try {
      return await fs.readFile(filePath);
    } catch (error) {
      logger.error(`Error reading file ${filePath}:`, error);
      throw new Error('File not found');
    }
  }
  
  async deleteFile(filePath: string): Promise<void> {
    try {
      await fs.unlink(filePath);
      logger.info(`File deleted: ${filePath}`);
    } catch (error) {
      logger.error(`Error deleting file ${filePath}:`, error);
      // Don't throw error for file deletion failures
    }
  }
  
  async fileExists(filePath: string): Promise<boolean> {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }
  
  getFileInfo(filePath: string): { size: number; mimeType: string } {
    const stats = require('fs').statSync(filePath);
    const extension = path.extname(filePath).toLowerCase();
    
    const mimeTypes: Record<string, string> = {
      '.pdf': 'application/pdf',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.doc': 'application/msword',
      '.xml': 'application/xml',
      '.md': 'text/markdown',
      '.txt': 'text/plain',
    };
    
    return {
      size: stats.size,
      mimeType: mimeTypes[extension] || 'application/octet-stream',
    };
  }
  
  validateFileType(mimeType: string): boolean {
    return config.storage.allowedTypes.some(type => {
      const typeMap: Record<string, string[]> = {
        'pdf': ['application/pdf'],
        'docx': ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword'],
        'xml': ['application/xml', 'text/xml'],
        'md': ['text/markdown'],
        'txt': ['text/plain'],
      };
      return typeMap[type]?.includes(mimeType) || false;
    });
  }
  
  validateFileSize(size: number): boolean {
    const maxSizeBytes = this.parseSize(config.storage.maxSize);
    return size <= maxSizeBytes;
  }
  
  private parseSize(sizeStr: string): number {
    const units: Record<string, number> = {
      'B': 1,
      'KB': 1024,
      'MB': 1024 * 1024,
      'GB': 1024 * 1024 * 1024,
    };
    
    const match = sizeStr.match(/^(\d+(?:\.\d+)?)\s*(B|KB|MB|GB)$/i);
    if (!match) {
      return 50 * 1024 * 1024; // Default 50MB
    }
    
    const size = parseFloat(match[1]);
    const unit = match[2].toUpperCase();
    
    return size * (units[unit] || 1);
  }
}
