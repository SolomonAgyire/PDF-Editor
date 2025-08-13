import type { DocumentFile, DocumentUploadResult } from '../types/pdf.types';
import { generateId, storage } from '../utils/helpers';
import { STORAGE_KEYS } from '../utils/constants';
import { validateFile, validateDocument } from '../validation/schemas';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const CHUNK_SIZE = 1024 * 1024;
const MAX_CHUNKS = 10;

interface FileMetadata {
  totalChunks: number;
  originalSize: number;
}

class DocumentService {
  private readonly storageKey = STORAGE_KEYS.recentFiles;

  private fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  }

  private async checkStorageQuota(): Promise<{ available: number; used: number; total: number }> {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      try {
        const estimate = await navigator.storage.estimate();
        return {
          available: estimate.quota ? estimate.quota - (estimate.usage || 0) : 0,
          used: estimate.usage || 0,
          total: estimate.quota || 0
        };
      } catch (error) {
        console.warn('Failed to get storage estimate, using fallback:', error);
      }
    }
    
    const used = JSON.stringify(localStorage).length;
    const total = 5 * 1024 * 1024;
    return {
      available: total - used,
      used,
      total
    };
  }

  private async storeLargeFile(fileId: string, fileContent: string): Promise<boolean> {
    try {
      const chunks = this.chunkString(fileContent, CHUNK_SIZE);
      
      if (chunks.length > MAX_CHUNKS) {
        throw new Error(`File too large. Maximum size is ${MAX_FILE_SIZE / (1024 * 1024)}MB`);
      }

      for (let i = 0; i < chunks.length; i++) {
        const chunkKey = `${fileId}_chunk_${i}`;
        storage.set(chunkKey, chunks[i]);
      }

      const metadata: FileMetadata = {
        totalChunks: chunks.length,
        originalSize: fileContent.length
      };
      storage.set(`${fileId}_metadata`, metadata);

      return true;
    } catch (error) {
      console.error('Failed to store large file:', error);
      return false;
    }
  }

  private getLargeFile(fileId: string): string | null {
    try {
      const metadata = storage.get<FileMetadata>(`${fileId}_metadata`);
      if (!metadata) return null;

      let fileContent = '';
      for (let i = 0; i < metadata.totalChunks; i++) {
        const chunkKey = `${fileId}_chunk_${i}`;
        const chunk = storage.get(chunkKey);
        if (!chunk) return null;
        fileContent += chunk;
      }

      if (fileContent.startsWith('data:')) {
        return fileContent;
      } else {
        // Reconstruct the data URL
        return `data:application/pdf;base64,${fileContent}`;
      }
    } catch (error) {
      console.error('Failed to retrieve large file:', error);
      return null;
    }
  }

  private chunkString(str: string, size: number): string[] {
    const chunks: string[] = [];
    for (let i = 0; i < str.length; i += size) {
      chunks.push(str.slice(i, i + size));
    }
    return chunks;
  }

  private cleanupLargeFile(fileId: string): void {
    try {
      const metadata = storage.get<FileMetadata>(`${fileId}_metadata`);
      if (metadata) {
        for (let i = 0; i < metadata.totalChunks; i++) {
          const chunkKey = `${fileId}_chunk_${i}`;
          storage.remove(chunkKey);
        }
        storage.remove(`${fileId}_metadata`);
      }
    } catch (error) {
      console.error('Failed to cleanup large file:', error);
    }
  }

  getDocuments(): DocumentFile[] {
    try {
      const documents = storage.get<DocumentFile[]>(this.storageKey) || [];
      
      return documents.map(doc => ({
        ...doc,
        uploadDate: new Date(doc.uploadDate),
        lastEdited: new Date(doc.lastEdited),
      }));
    } catch (error) {
      console.error('Failed to load documents:', error);
      return [];
    }
  }

  private saveDocuments(documents: DocumentFile[]): void {
    try {
      storage.set(this.storageKey, documents);
    } catch (error: any) {
      console.error('Failed to save documents:', error);
      
      if (error.name === 'QuotaExceededError') {
        console.warn('Storage quota exceeded, attempting to clear space...');
        try {
          const keysToClear = ['pdfeditor_preferences', 'pdfeditor_drafts'];
          keysToClear.forEach(key => {
            try {
              localStorage.removeItem(key);
            } catch (e) {
              // Ignore errors when clearing
            }
          });
          
          storage.set(this.storageKey, documents);
          return;
        } catch (retryError) {
          console.error('Failed to save even after clearing space:', retryError);
        }
      }
      
      throw new Error('Storage quota exceeded. Please delete some documents and try again.');
    }
  }

  async uploadDocument(file: File): Promise<DocumentUploadResult> {
    try {
      if (file.size > MAX_FILE_SIZE) {
        return {
          success: false,
          error: `File size exceeds maximum limit of ${MAX_FILE_SIZE / (1024 * 1024)}MB`
        };
      }

      validateFile(file);
    } catch (error: any) {
      return { 
        success: false, 
        error: error.errors?.[0]?.message || 'Invalid file format or size' 
      };
    }

    try {
      const quota = await this.checkStorageQuota();
      const estimatedSize = file.size * 1.4;
      
      if (estimatedSize > quota.available) {
        return {
          success: false,
          error: 'Storage quota exceeded. Please delete some documents and try again.'
        };
      }

      // Simulate file upload delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Store the actual file content as base64
      const fileContent = await this.fileToBase64(file);
      
      const document: DocumentFile = {
        id: generateId(),
        filename: file.name,
        fileSize: file.size,
        uploadDate: new Date(),
        lastEdited: new Date(),
        storagePath: `documents/${generateId()}-${file.name}`,
        pageCount: 1,
        userId: 'current-user',
        fileContent: '',
      };

      let storageSuccess = true;
      if (fileContent.length > CHUNK_SIZE) {
        storageSuccess = await this.storeLargeFile(document.id, fileContent);
        document.fileContent = '';
      } else {
        document.fileContent = fileContent;
      }

      if (!storageSuccess) {
        return {
          success: false,
          error: 'Failed to store file. Please try again.'
        };
      }

      const documents = this.getDocuments();
      documents.unshift(document);
      this.saveDocuments(documents);

      return { success: true, document };
    } catch (error: any) {
      console.error('DocumentService: Upload error:', error);
      
      if (error.message?.includes('quota')) {
        return { 
          success: false, 
          error: 'Storage quota exceeded. Please delete some documents and try again.' 
        };
      }
      
      return { success: false, error: 'Upload failed. Please try again.' };
    }
  }

  async deleteDocument(documentId: string): Promise<boolean> {
    try {
      const documents = this.getDocuments();
      const document = documents.find(doc => doc.id === documentId);
      
      if (document && !document.fileContent) {
        this.cleanupLargeFile(documentId);
      }
      
      const filteredDocuments = documents.filter(doc => doc.id !== documentId);
      this.saveDocuments(filteredDocuments);
      return true;
    } catch (error) {
      console.error('Document deletion failed:', error);
      return false;
    }
  }

  getDocumentById(documentId: string): DocumentFile | null {
    try {
      const documents = this.getDocuments();
      return documents.find(doc => doc.id === documentId) || null;
    } catch (error) {
      console.error('Failed to get document by ID:', error);
      return null;
    }
  }

  async updateDocument(documentId: string, updates: Partial<DocumentFile>): Promise<boolean> {
    try {
      const documents = this.getDocuments();
      const documentIndex = documents.findIndex(doc => doc.id === documentId);
      
      if (documentIndex === -1) return false;
      
      documents[documentIndex] = {
        ...documents[documentIndex],
        ...updates,
        lastEdited: new Date(),
      };
      
      this.saveDocuments(documents);
      return true;
    } catch (error) {
      console.error('Document update failed:', error);
      return false;
    }
  }

  getFileContent(documentId: string): string | null {
    try {
      const document = this.getDocumentById(documentId);
      if (!document) {
        console.error('Document not found:', documentId);
        return null;
      }

      console.log('Getting file content for:', document.filename);
      console.log('Has fileContent:', !!document.fileContent);
      console.log('FileContent length:', document.fileContent?.length || 0);

      if (!document.fileContent) {
        console.log('Retrieving large file from chunks...');
        const largeFileContent = this.getLargeFile(documentId);
        console.log('Large file content length:', largeFileContent?.length || 0);
        return largeFileContent;
      }

      console.log('Returning direct file content');
      return document.fileContent;
    } catch (error) {
      console.error('Failed to get file content:', error);
      return null;
    }
  }
}

export const documentService = new DocumentService();
