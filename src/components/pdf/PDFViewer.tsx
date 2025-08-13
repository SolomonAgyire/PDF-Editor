import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { useDocumentStore } from '../../stores/documentStore';
import { documentService } from '../../services/documentService';
import InlineTextEditor from './InlineTextEditor';
import type { DocumentFile } from '../../types/pdf.types';

// Configure PDF.js worker - Use CDN version to avoid Vite module issues
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface TextElement {
  id: string;
  content: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontFamily: string;
  color: string;
  rotation: number;
  pageNumber: number;
  isBold?: boolean;
  isItalic?: boolean;
  isUnderlined?: boolean;
  alignment?: 'left' | 'center' | 'right';
}

interface PDFViewerProps {
  documentId: string;
  onPageChange?: (pageNumber: number) => void;
  onDocumentLoad?: (totalPages: number) => void;
  onTextElementClick?: (x: number, y: number, pageNumber: number) => void;
  zoom?: number;
  selectedPage?: number;
  selectedTool?: 'select' | 'text';
  textElements?: TextElement[];
  editingElementId?: string | null;
  onTextElementUpdate?: (element: TextElement) => void;
  onTextElementDelete?: (elementId: string) => void;
  onTextElementStartEdit?: (elementId: string) => void;
  onTextElementFinishEdit?: () => void;
}

interface TextLayer {
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  fontSize: number;
  fontFamily: string;
  color: string;
}

const PDFViewer: React.FC<PDFViewerProps> = ({
  documentId,
  onPageChange,
  onDocumentLoad,
  onTextElementClick,
  zoom = 1.0,
  selectedPage = 1,
  selectedTool = 'select',
  textElements = [],
  editingElementId = null,
  onTextElementUpdate,
  onTextElementDelete,
  onTextElementStartEdit,
  onTextElementFinishEdit,
}) => {
  const { documents } = useDocumentStore();
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pdfData, setPdfData] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [textLayers, setTextLayers] = useState<Map<number, TextLayer[]>>(new Map());
  const viewerRef = useRef<HTMLDivElement>(null);

  // Find the document
  const document = documents.find(doc => doc.id === documentId);

  // Load PDF data
  useEffect(() => {
    if (!document) {
      setError('Document not found');
      setLoading(false);
      return;
    }

    const loadPDF = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get file content from service
        const fileContent = documentService.getFileContent(documentId);
        
        if (!fileContent) {
          throw new Error('PDF file content not found');
        }

        setPdfData(fileContent);
      } catch (err) {
        console.error('Error loading PDF:', err);
        setError(err instanceof Error ? err.message : 'Failed to load PDF');
      } finally {
        setLoading(false);
      }
    };

    loadPDF();
  }, [document, documentId]);

  const onDocumentLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    if (onDocumentLoad) {
      onDocumentLoad(numPages);
    }
  }, [onDocumentLoad]);

  const onDocumentLoadError = useCallback((error: Error) => {
    console.error('Error loading PDF document:', error);
    setError('Failed to load PDF document');
  }, []);

  // Handle canvas click to detect text areas
  const handleCanvasClick = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    if (selectedTool !== 'text' || !onTextElementClick || !viewerRef.current) return;

    const rect = viewerRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / zoom;
    const y = (event.clientY - rect.top) / zoom;

    onTextElementClick(x, y, selectedPage);
  }, [onTextElementClick, zoom, selectedPage, selectedTool]);

  // Get text elements for current page
  const currentPageElements = textElements.filter(element => element.pageNumber === selectedPage);

  if (loading) {
    return (
      <div className="pdf-loading">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading PDF Document...</p>
          <p className="text-gray-500 text-sm mt-2">Please wait while we prepare your document for editing</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="text-red-500 mb-4">
            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 15.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <p className="text-red-600 font-medium mb-2">Error Loading PDF</p>
          <p className="text-gray-600 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (!pdfData) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <p className="text-gray-600">No PDF data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pdf-viewer-container">
      <div 
        ref={viewerRef}
        className="pdf-viewer relative"
        onClick={handleCanvasClick}
        style={{ 
          transform: `scale(${zoom})`, 
          transformOrigin: 'top center',
          cursor: selectedTool === 'text' ? 'crosshair' : 'default'
        }}
      >
        <Document
          file={pdfData}
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={onDocumentLoadError}
          loading={
            <div className="flex items-center justify-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          }
        >
          <Page
            pageNumber={selectedPage}
            renderTextLayer={true}
            renderAnnotationLayer={false}
            className="pdf-page"
          />
        </Document>

        {/* Render text elements for current page */}
        {currentPageElements.map((element) => (
          <InlineTextEditor
            key={element.id}
            element={element}
            zoom={zoom}
            isEditing={editingElementId === element.id}
            onUpdate={onTextElementUpdate || (() => {})}
            onStartEdit={() => onTextElementStartEdit?.(element.id)}
            onFinishEdit={() => onTextElementFinishEdit?.()}
            onDelete={() => onTextElementDelete?.(element.id)}
          />
        ))}
      </div>
    </div>
  );
};

export default PDFViewer;
