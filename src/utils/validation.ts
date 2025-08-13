import { z } from 'zod';
import { FILE_LIMITS } from './constants';

// File validation schemas
export const fileSchema = z.object({
  name: z.string().min(1, 'Filename is required'),
  size: z.number().max(FILE_LIMITS.maxFileSize, `File must be smaller than ${FILE_LIMITS.maxFileSize / 1024 / 1024}MB`),
  type: z.enum(['application/pdf'], { errorMap: () => ({ message: 'Only PDF files are allowed' }) }),
});

// Authentication schemas
export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
  firstName: z.string().min(1, 'First name is required').optional(),
  lastName: z.string().min(1, 'Last name is required').optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// Profile validation
export const profileSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Please enter a valid email address'),
});

// PDF text element validation
export const textElementSchema = z.object({
  content: z.string().min(1, 'Text content is required'),
  x: z.number().min(0, 'X position must be positive'),
  y: z.number().min(0, 'Y position must be positive'),
  width: z.number().min(1, 'Width must be positive'),
  height: z.number().min(1, 'Height must be positive'),
  fontSize: z.number().min(8, 'Font size must be at least 8').max(72, 'Font size must be at most 72'),
  fontFamily: z.string().min(1, 'Font family is required'),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Color must be a valid hex color'),
  pageNumber: z.number().min(1, 'Page number must be at least 1'),
  rotation: z.number().min(-360).max(360).optional(),
  bold: z.boolean().optional(),
  italic: z.boolean().optional(),
  underline: z.boolean().optional(),
});

// Export options validation
export const exportOptionsSchema = z.object({
  format: z.enum(['pdf', 'image', 'text']),
  quality: z.number().min(0.1).max(1).optional(),
  pages: z.array(z.number().min(1)).optional(),
  flattenText: z.boolean().optional(),
});

// Utility functions for validation
export const validateFile = (file: File) => {
  try {
    fileSchema.parse({
      name: file.name,
      size: file.size,
      type: file.type,
    });
    return { isValid: true, errors: [] };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        isValid: false,
        errors: error.errors.map(err => err.message),
      };
    }
    return {
      isValid: false,
      errors: ['Invalid file'],
    };
  }
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): {
  isValid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];
  
  if (password.length < 6) {
    errors.push('Password must be at least 6 characters');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const sanitizeFilename = (filename: string): string => {
  // Remove or replace invalid characters
  return filename
    .replace(/[<>:"/\\|?*]/g, '_')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .trim();
};

export const validateCoordinates = (x: number, y: number, pageWidth: number, pageHeight: number): boolean => {
  return x >= 0 && x <= pageWidth && y >= 0 && y <= pageHeight;
};
