export interface ApiResponse<T = any> {
  data: T;
  success: boolean;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface FileUploadResponse {
  id: string;
  filename: string;
  fileSize: number;
  storagePath: string;
  thumbnailUrl?: string;
  uploadedAt: Date;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

export type ApiMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

export interface ApiRequestConfig {
  url: string;
  method: ApiMethod;
  data?: any;
  params?: Record<string, any>;
  headers?: Record<string, string>;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}
