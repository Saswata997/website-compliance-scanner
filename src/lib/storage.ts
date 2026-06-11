import fs from 'fs/promises';
import path from 'path';

export class StorageService {
  private baseDir = path.join(process.cwd(), 'storage', 'screenshots');

  async ensureDir() {
    try {
      await fs.mkdir(this.baseDir, { recursive: true });
    } catch (e) {
      console.error('Failed to create storage directory:', e);
    }
  }

  async saveFile(fileName: string, buffer: Buffer): Promise<string> {
    await this.ensureDir();
    const filePath = path.join(this.baseDir, fileName);
    await fs.writeFile(filePath, buffer);
    return filePath;
  }

  getPublicPath(fileName: string): string {
    return `/screenshots/${fileName}`;
  }
}

export const storage = new StorageService();
