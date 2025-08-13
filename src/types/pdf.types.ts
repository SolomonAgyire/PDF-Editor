export interface DocumentFile {
  id: string;
  filename: string;
  fileSize: number;
  uploadDate: Date;
  lastEdited: Date;
  storagePath: string;
  thumbnailUrl?: string;
  pageCount: number;
  userId: string;
  fileContent?: string; // Base64 encoded file content for localStorage
}

export interface DocumentUploadResult {
  success: boolean;
  document?: DocumentFile;
  error?: string;
}

// Explicit export to ensure module recognition
export type { DocumentFile as DocumentFileType };

export interface PDFPage {
  pageNumber: number;
  width: number;
  height: number;
  scale: number;
}

export interface TextElement {
  id: string;
  content: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontFamily: string;
  color: string;
  pageNumber: number;
  rotation?: number;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
}

export interface FontOption {
  family: string;
  displayName: string;
  category: 'serif' | 'sans-serif' | 'monospace' | 'handwriting' | 'fantasy';
  variants: string[];
  source: 'google' | 'system' | 'custom';
}

export interface EditAction {
  id: string;
  type: 'text_edit' | 'text_add' | 'text_delete' | 'font_change' | 'position_change';
  elementId: string;
  oldValue: any;
  newValue: any;
  timestamp: Date;
}

export interface PDFViewerState {
  scale: number;
  currentPage: number;
  totalPages: number;
  isLoading: boolean;
  error: string | null;
}

export interface EditorState {
  selectedElement: TextElement | null;
  editHistory: EditAction[];
  currentHistoryIndex: number;
  isEditing: boolean;
  showToolbar: boolean;
}

export type PDFExportFormat = 'pdf' | 'image' | 'text';

export interface ExportOptions {
  format: PDFExportFormat;
  quality?: number;
  pages?: number[];
  flattenText?: boolean;
}

// Ensure all exports are accessible
export {
  type DocumentFile,
  type DocumentUploadResult,
  type PDFPage,
  type TextElement,
  type FontOption,
  type EditAction,
  type PDFViewerState,
  type EditorState,
  type ExportOptions,
  type PDFExportFormat,
};
