// App Configuration
export const APP_CONFIG = {
  name: 'PDFEditor Pro',
  version: '1.0.0',
  description: 'Professional PDF text editing in your browser',
  supportEmail: 'support@pdfeditor.pro',
} as const;

// File Upload Limits
export const FILE_LIMITS = {
  maxFileSize: 10 * 1024 * 1024, // 10MB (reduced for localStorage compatibility)
  maxFiles: 100,
  allowedTypes: ['application/pdf'],
  allowedExtensions: ['.pdf'],
} as const;

// PDF Editor Configuration
export const PDF_CONFIG = {
  defaultZoom: 1.0,
  minZoom: 0.25,
  maxZoom: 4.0,
  zoomStep: 0.25,
  defaultDPI: 96,
  renderQuality: 1.5,
  maxFileSize: FILE_LIMITS.maxFileSize, // Reference for validation
} as const;

// Font Configuration
export const FONT_CONFIG = {
  defaultFont: 'Inter',
  defaultSize: 14,
  minSize: 8,
  maxSize: 72,
  sizeStep: 1,
  colors: [
    '#000000', // Black
    '#374151', // Gray-700
    '#6B7280', // Gray-500
    '#DC2626', // Red-600
    '#EA580C', // Orange-600
    '#D97706', // Amber-600
    '#65A30D', // Lime-600
    '#16A34A', // Green-600
    '#059669', // Emerald-600
    '#0891B2', // Cyan-600
    '#0284C7', // Sky-600
    '#2563EB', // Blue-600
    '#7C3AED', // Violet-600
    '#C026D3', // Fuchsia-600
    '#E11D48', // Rose-600
  ],
} as const;

// Google Fonts (most popular for PDF editing)
export const GOOGLE_FONTS = [
  { family: 'Inter', category: 'sans-serif' },
  { family: 'Roboto', category: 'sans-serif' },
  { family: 'Open Sans', category: 'sans-serif' },
  { family: 'Lato', category: 'sans-serif' },
  { family: 'Montserrat', category: 'sans-serif' },
  { family: 'Source Sans Pro', category: 'sans-serif' },
  { family: 'Nunito', category: 'sans-serif' },
  { family: 'Poppins', category: 'sans-serif' },
  { family: 'Merriweather', category: 'serif' },
  { family: 'Playfair Display', category: 'serif' },
  { family: 'Source Serif Pro', category: 'serif' },
  { family: 'Lora', category: 'serif' },
  { family: 'Roboto Mono', category: 'monospace' },
  { family: 'Source Code Pro', category: 'monospace' },
  { family: 'JetBrains Mono', category: 'monospace' },
] as const;

// System Fonts
export const SYSTEM_FONTS = [
  { family: 'Arial', category: 'sans-serif' },
  { family: 'Helvetica', category: 'sans-serif' },
  { family: 'Times New Roman', category: 'serif' },
  { family: 'Georgia', category: 'serif' },
  { family: 'Courier New', category: 'monospace' },
  { family: 'Verdana', category: 'sans-serif' },
  { family: 'Trebuchet MS', category: 'sans-serif' },
  { family: 'Tahoma', category: 'sans-serif' },
] as const;

// API Endpoints
export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
    refresh: '/auth/refresh',
    profile: '/auth/profile',
  },
  documents: {
    list: '/documents',
    upload: '/documents/upload',
    download: '/documents/:id/download',
    delete: '/documents/:id',
    update: '/documents/:id',
  },
  pdf: {
    extract: '/pdf/extract-text',
    save: '/pdf/save',
    export: '/pdf/export',
  },
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
  auth: 'pdfeditor_auth',
  preferences: 'pdfeditor_preferences',
  drafts: 'pdfeditor_drafts',
  recentFiles: 'pdfeditor_recent',
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  fileTooBig: `File size must be less than ${FILE_LIMITS.maxFileSize / 1024 / 1024}MB`,
  invalidFileType: 'Only PDF files are allowed',
  networkError: 'Network error. Please check your connection.',
  unauthorizedError: 'You need to log in to perform this action',
  serverError: 'Server error. Please try again later.',
  validationError: 'Please check your input and try again',
} as const;

// Success Messages  
export const SUCCESS_MESSAGES = {
  fileSaved: 'File saved successfully',
  fileUploaded: 'File uploaded successfully',
  profileUpdated: 'Profile updated successfully',
  passwordChanged: 'Password changed successfully',
} as const;
