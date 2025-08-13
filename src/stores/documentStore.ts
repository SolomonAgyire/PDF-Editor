import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { DocumentFile, DocumentUploadResult } from '../types/pdf.types';
import { documentService } from '../services/documentService';

interface DocumentState {
  // State
  documents: DocumentFile[];
  isLoading: boolean;
  isUploading: boolean;
  error: string | null;
  selectedDocument: DocumentFile | null;
  
  // Actions
  setDocuments: (documents: DocumentFile[]) => void;
  setLoading: (loading: boolean) => void;
  setUploading: (uploading: boolean) => void;
  setError: (error: string | null) => void;
  setSelectedDocument: (document: DocumentFile | null) => void;
  
  // Async actions
  loadDocuments: () => Promise<void>;
  uploadDocument: (file: File) => Promise<DocumentUploadResult>;
  deleteDocument: (documentId: string) => Promise<boolean>;
  selectDocumentById: (documentId: string) => void;
  clearError: () => void;
}

// Type for the persisted state
type PersistedState = Pick<DocumentState, 'documents' | 'selectedDocument'>;

export const useDocumentStore = create<DocumentState>()(
  devtools(
    persist(
      immer((set, get) => ({
        // Initial state
        documents: [],
        isLoading: false,
        isUploading: false,
        error: null,
        selectedDocument: null,

        // Sync actions
        setDocuments: (documents) => 
          set((state) => {
            state.documents = documents;
          }),

        setLoading: (loading) =>
          set((state) => {
            state.isLoading = loading;
          }),

        setUploading: (uploading) =>
          set((state) => {
            state.isUploading = uploading;
          }),

        setError: (error) =>
          set((state) => {
            state.error = error;
          }),

        setSelectedDocument: (document) =>
          set((state) => {
            state.selectedDocument = document;
          }),

        clearError: () =>
          set((state) => {
            state.error = null;
          }),

        // Async actions
        loadDocuments: async () => {
          try {
            set((state) => {
              state.isLoading = true;
              state.error = null;
            });

            const documents = documentService.getDocuments();
            
            set((state) => {
              state.documents = documents;
              state.isLoading = false;
            });
          } catch (error: any) {
            const errorMessage = error.message?.includes('quota') 
              ? 'Storage quota exceeded. Please delete some documents and refresh the page.'
              : 'Failed to load documents';
            
            set((state) => {
              state.error = errorMessage;
              state.isLoading = false;
            });
            console.error('Failed to load documents:', error);
          }
        },

        uploadDocument: async (file: File): Promise<DocumentUploadResult> => {
          try {
            set((state) => {
              state.isUploading = true;
              state.error = null;
            });

            const result = await documentService.uploadDocument(file);

            if (result.success && result.document) {
              set((state) => {
                state.documents.unshift(result.document!);
                state.isUploading = false;
              });
            } else {
              set((state) => {
                state.error = result.error || 'Upload failed';
                state.isUploading = false;
              });
            }

            return result;
          } catch (error: any) {
            const errorMessage = error.message?.includes('quota') 
              ? 'Storage quota exceeded. Please delete some documents and try again.'
              : 'Upload failed unexpectedly';
            
            set((state) => {
              state.error = errorMessage;
              state.isUploading = false;
            });
            console.error('Document upload error:', error);
            return { success: false, error: errorMessage };
          }
        },

        deleteDocument: async (documentId: string): Promise<boolean> => {
          try {
            set((state) => {
              state.error = null;
            });

            const success = await documentService.deleteDocument(documentId);

            if (success) {
              set((state) => {
                state.documents = state.documents.filter(doc => doc.id !== documentId);
                // Clear selected document if it was deleted
                if (state.selectedDocument?.id === documentId) {
                  state.selectedDocument = null;
                }
              });
            } else {
              set((state) => {
                state.error = 'Failed to delete document';
              });
            }

            return success;
          } catch (error: any) {
            const errorMessage = error.message?.includes('quota') 
              ? 'Storage quota exceeded. Please try again.'
              : 'Failed to delete document';
            
            set((state) => {
              state.error = errorMessage;
            });
            console.error('Document deletion error:', error);
            return false;
          }
        },

        selectDocumentById: (documentId: string) => {
          const { documents } = get();
          const document = documents.find(doc => doc.id === documentId);
          set((state) => {
            state.selectedDocument = document || null;
          });
        },
      })),
      {
        name: 'document-store',
        // Only persist documents, not loading states
        partialize: (state): PersistedState => ({ 
          documents: state.documents,
          selectedDocument: state.selectedDocument 
        }),
        // Add error handling for persistence
        onRehydrateStorage: () => (state) => {
          if (state) {
            // Clear any loading states on rehydration
            state.isLoading = false;
            state.isUploading = false;
            state.error = null;
          }
        },
      }
    ),
    {
      name: 'document-store',
    }
  )
);
