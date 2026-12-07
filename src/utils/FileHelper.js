// src/utils/FileHelper.js
import fs from 'fs/promises';

export class FileHelper {
  static async readJSON(filePath) {
    const content = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(content);
  }
}
