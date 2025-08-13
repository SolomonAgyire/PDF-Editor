import { z } from 'zod';
import { PDF_CONFIG } from '../utils/constants';

// File validation schema
export const FileUploadSchema = z.object({
  file: z.instanceof(File, { message: 'Please select a valid file' }),
  size: z.number()
    .max(PDF_CONFIG.maxFileSize, `File size must be less than ${PDF_CONFIG.maxFileSize / (1024 * 1024)}MB`)
    .min(1, 'File cannot be empty'),
  type: z.string()
    .refine((type) => type.includes('pdf'), 'Only PDF files are allowed'),
});

// Document metadata schema
export const DocumentSchema = z.object({
  id: z.string().uuid('Invalid document ID'),
  filename: z.string()
    .min(1, 'Filename cannot be empty')
    .max(255, 'Filename too long')
    .refine((name) => name.endsWith('.pdf'), 'File must be a PDF'),
  fileSize: z.number()
    .positive('File size must be positive')
    .max(PDF_CONFIG.maxFileSize, 'File too large'),
  uploadDate: z.date(),
  lastEdited: z.date(),
  storagePath: z.string().min(1, 'Storage path required'),
  thumbnailUrl: z.string().url('Invalid thumbnail URL').optional(),
  pageCount: z.number().positive('Page count must be positive'),
  userId: z.string().min(1, 'User ID required'),
  fileContent: z.string().optional(),
});

// Text element schema for PDF editing
export const TextElementSchema = z.object({
  id: z.string().uuid(),
  content: z.string().min(1, 'Text content cannot be empty'),
  x: z.number().min(0, 'X coordinate must be non-negative'),
  y: z.number().min(0, 'Y coordinate must be non-negative'),
  width: z.number().positive('Width must be positive'),
  height: z.number().positive('Height must be positive'),
  fontSize: z.number()
    .min(8, 'Font size too small')
    .max(72, 'Font size too large'),
  fontFamily: z.string().min(1, 'Font family required'),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid color format'),
  rotation: z.number()
    .min(-360, 'Invalid rotation')
    .max(360, 'Invalid rotation'),
  pageNumber: z.number().positive('Page number must be positive'),
});

// User authentication schema
export const UserAuthSchema = z.object({
  email: z.string()
    .email('Invalid email address')
    .min(1, 'Email is required'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one lowercase letter, one uppercase letter, and one number'
    ),
});

// User profile schema
export const UserProfileSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  firstName: z.string()
    .min(1, 'First name is required')
    .max(50, 'First name too long'),
  lastName: z.string()
    .min(1, 'Last name is required')
    .max(50, 'Last name too long'),
  avatar: z.string().url('Invalid avatar URL').optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// PDF export options schema
export const ExportOptionsSchema = z.object({
  format: z.enum(['pdf', 'png', 'jpg'], {
    errorMap: () => ({ message: 'Format must be PDF, PNG, or JPG' })
  }),
  quality: z.number()
    .min(10, 'Quality too low')
    .max(100, 'Quality too high')
    .default(90),
  includeAnnotations: z.boolean().default(true),
  pageRange: z.object({
    start: z.number().positive('Start page must be positive'),
    end: z.number().positive('End page must be positive'),
  }).optional(),
});

// API response schemas
export const ApiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.string().optional(),
  timestamp: z.date().default(() => new Date()),
});

// Form validation helpers
export const validateFile = (file: File) => {
  return FileUploadSchema.parse({
    file,
    size: file.size,
    type: file.type,
  });
};

export const validateDocument = (document: unknown) => {
  return DocumentSchema.parse(document);
};

export const validateTextElement = (element: unknown) => {
  return TextElementSchema.parse(element);
};

export const validateUserAuth = (data: unknown) => {
  return UserAuthSchema.parse(data);
};

export const validateUserProfile = (profile: unknown) => {
  return UserProfileSchema.parse(profile);
};

export const validateExportOptions = (options: unknown) => {
  return ExportOptionsSchema.parse(options);
};

// Type exports for TypeScript
export type FileUpload = z.infer<typeof FileUploadSchema>;
export type Document = z.infer<typeof DocumentSchema>;
export type TextElement = z.infer<typeof TextElementSchema>;
export type UserAuth = z.infer<typeof UserAuthSchema>;
export type UserProfile = z.infer<typeof UserProfileSchema>;
export type ExportOptions = z.infer<typeof ExportOptionsSchema>;
export type ApiResponse = z.infer<typeof ApiResponseSchema>;
