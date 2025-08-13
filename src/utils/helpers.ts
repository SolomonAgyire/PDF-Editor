import { v4 as uuidv4 } from 'uuid';

export const formatFileSize = (bytes: number): string => {
  const units = ['B', 'KB', 'MB', 'GB'];
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
};

export const formatDate = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) {
    return 'Invalid date';
  }
  
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(dateObj);
};

export const generateId = (): string => {
  return uuidv4();
};

export const validatePDFFile = (file: File): { isValid: boolean; error?: string } => {
  if (!file.type.includes('pdf')) {
    return { isValid: false, error: 'Only PDF files are allowed' };
  }
  
  const maxSize = 50 * 1024 * 1024;
  if (file.size > maxSize) {
    return { isValid: false, error: 'File size must be less than 50MB' };
  }
  
  return { isValid: true };
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
};

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export const storage = {
  get: <T>(key: string): T | null => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  },
  
  set: <T>(key: string, value: T): void => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  },
  
  remove: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Failed to remove from localStorage:', error);
    }
  },
};

export const storageUtils = {
  getStorageInfo: async (): Promise<{ used: number; total: number; available: number }> => {
    try {
      let totalUsed = 0;
      const keys = Object.keys(localStorage);
      
      for (const key of keys) {
        const value = localStorage.getItem(key);
        if (value) {
          totalUsed += value.length;
        }
      }
      
      const localStorageLimit = 5 * 1024 * 1024;
      
      return {
        used: totalUsed,
        total: localStorageLimit,
        available: Math.max(0, localStorageLimit - totalUsed)
      };
    } catch (error) {
      console.error('Failed to calculate storage usage:', error);
      return {
        used: 0,
        total: 5 * 1024 * 1024,
        available: 5 * 1024 * 1024
      };
    }
  },

  clearAllData: (): void => {
    try {
      localStorage.clear();
      sessionStorage.clear();
      
      if ('indexedDB' in window) {
        indexedDB.databases().then(databases => {
          databases.forEach(db => {
            if (db.name && db.name.includes('pdfeditor')) {
              indexedDB.deleteDatabase(db.name);
            }
          });
        });
      }
    } catch (error) {
      console.error('Failed to clear storage:', error);
    }
  },

  clearStorageSpace: (): boolean => {
    try {
      const keysToClear = [
        'pdfeditor_preferences',
        'pdfeditor_drafts',
        'pdfeditor_auth'
      ];
      
      let cleared = false;
      keysToClear.forEach(key => {
        try {
          if (localStorage.getItem(key)) {
            localStorage.removeItem(key);
            cleared = true;
          }
        } catch (e) {
          // Ignore errors when clearing
        }
      });
      
      return cleared;
    } catch (error) {
      console.error('Failed to clear storage space:', error);
      return false;
    }
  },

  formatBytes: (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },

  isStorageNearlyFull: async (threshold: number = 0.9): Promise<boolean> => {
    const info = await storageUtils.getStorageInfo();
    return (info.used / info.total) > threshold;
  },

  saveWithRetry: (key: string, value: string): boolean => {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (error) {
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        console.warn('Storage quota exceeded, attempting to clear space...');
        if (storageUtils.clearStorageSpace()) {
          try {
            localStorage.setItem(key, value);
            return true;
          } catch (retryError) {
            console.error('Failed to save even after clearing space:', retryError);
            return false;
          }
        }
      }
      console.error('Failed to save to storage:', error);
      return false;
    }
  },

  getStorageDetails: (): { key: string; size: number; sizeFormatted: string }[] => {
    try {
      const details = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          const value = localStorage.getItem(key);
          const size = value ? value.length : 0;
          details.push({
            key,
            size,
            sizeFormatted: storageUtils.formatBytes(size)
          });
        }
      }
      return details.sort((a, b) => b.size - a.size);
    } catch (error) {
      console.error('Failed to get storage details:', error);
      return [];
    }
  },

  getStorageBreakdown: (): { category: string; size: number; sizeFormatted: string; items: number }[] => {
    try {
      const details = storageUtils.getStorageDetails();
      const categories: { [key: string]: { size: number; items: number } } = {};
      
      details.forEach(item => {
        let category = 'Other';
        
        if (item.key.startsWith('pdfeditor_recent')) {
          category = 'Document Metadata';
        } else if (item.key.startsWith('document-store')) {
          category = 'App State';
        } else if (item.key.includes('chunk_')) {
          category = 'Document Chunks';
        } else if (item.key.includes('metadata')) {
          category = 'File Metadata';
        } else if (item.key.startsWith('pdfeditor_')) {
          category = 'App Data';
        }
        
        if (!categories[category]) {
          categories[category] = { size: 0, items: 0 };
        }
        categories[category].size += item.size;
        categories[category].items += 1;
      });
      
      return Object.entries(categories).map(([category, data]) => ({
        category,
        size: data.size,
        sizeFormatted: storageUtils.formatBytes(data.size),
        items: data.items
      })).sort((a, b) => b.size - a.size);
    } catch (error) {
      console.error('Failed to get storage breakdown:', error);
      return [];
    }
  },

  clearLargestItems: (count: number = 3): boolean => {
    try {
      const details = storageUtils.getStorageDetails();
      const pdfEditorItems = details.filter(item => 
        item.key.startsWith('pdfeditor') && 
        !item.key.includes('document-store')
      );
      
      let cleared = false;
      for (let i = 0; i < Math.min(count, pdfEditorItems.length); i++) {
        try {
          localStorage.removeItem(pdfEditorItems[i].key);
          console.log(`Cleared: ${pdfEditorItems[i].key} (${pdfEditorItems[i].sizeFormatted})`);
          cleared = true;
        } catch (e) {
          // Ignore errors when clearing
        }
      }
      
      return cleared;
    } catch (error) {
      console.error('Failed to clear largest items:', error);
      return false;
    }
  },

  testLocalStorageCapacity: (): number => {
    try {
      const cachedLimit = localStorage.getItem('pdfeditor_storage_limit');
      if (cachedLimit) {
        return parseInt(cachedLimit, 10);
      }
      
      let currentUsage = 0;
      const keys = Object.keys(localStorage);
      for (const key of keys) {
        const value = localStorage.getItem(key);
        if (value) {
          currentUsage += value.length;
        }
      }
      
      let testSize = 1024;
      const maxTestSize = 10 * 1024 * 1024;
      let lastSuccessfulSize = 0;
      
      while (testSize <= maxTestSize) {
        try {
          const testData = 'x'.repeat(testSize);
          const testKey = `storage_test_${Date.now()}_${Math.random()}`;
          
          localStorage.setItem(testKey, testData);
          
          localStorage.removeItem(testKey);
          lastSuccessfulSize = testSize;
          
          testSize = Math.min(testSize * 1.5, maxTestSize);
          
        } catch (error) {
          if (error instanceof Error && error.name === 'QuotaExceededError') {
            break;
          }
          break;
        }
      }
      
      const estimatedLimit = currentUsage + lastSuccessfulSize;
      
      try {
        localStorage.setItem('pdfeditor_storage_limit', estimatedLimit.toString());
      } catch (e) {
        // Ignore caching errors
      }
      
      return estimatedLimit;
    } catch (error) {
      console.error('Failed to test localStorage capacity:', error);
      return 5 * 1024 * 1024;
    }
  }
};

const setupStorageErrorHandler = () => {
  const originalSetItem = localStorage.setItem;
  localStorage.setItem = function(key: string, value: string) {
    try {
      originalSetItem.call(this, key, value);
    } catch (error) {
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        console.warn('Storage quota exceeded, attempting to clear space...');
        
        const keysToClear = ['pdfeditor_preferences', 'pdfeditor_drafts'];
        keysToClear.forEach(keyToClear => {
          try {
            localStorage.removeItem(keyToClear);
          } catch (e) {
            // Ignore errors when clearing
          }
        });
        
        try {
          originalSetItem.call(this, key, value);
        } catch (retryError) {
          console.warn('Still quota exceeded, attempting more aggressive clearing...');
          
          const allKeys = Object.keys(localStorage);
          const pdfEditorKeys = allKeys.filter(k => 
            k.startsWith('pdfeditor') && k !== key
          );
          
          const keysWithSizes = pdfEditorKeys.map(k => ({
            key: k,
            size: localStorage.getItem(k)?.length || 0
          })).sort((a, b) => b.size - a.size);
          
          for (const item of keysWithSizes.slice(0, 3)) {
            try {
              localStorage.removeItem(item.key);
              console.log(`Cleared large item: ${item.key} (${item.size} chars)`);
            } catch (e) {
              // Ignore errors when clearing
            }
          }
          
          try {
            originalSetItem.call(this, key, value);
          } catch (finalError) {
            console.error('Failed to set item even after aggressive clearing:', finalError);
            
            if (key === 'document-store') {
              console.warn('Document store too large, clearing it to prevent app crash');
              try {
                localStorage.removeItem('document-store');
                const minimalState = JSON.stringify({ documents: [], selectedDocument: null });
                originalSetItem.call(this, key, minimalState);
              } catch (clearError) {
                console.error('Failed to clear and reset document store:', clearError);
              }
            }
            
            if (key.startsWith('storage_test_')) {
              console.warn('Storage test failed, ignoring error');
              return;
            }
          }
        }
      } else {
        throw error;
      }
    }
  };
};

if (typeof window !== 'undefined') {
  setupStorageErrorHandler();
}
