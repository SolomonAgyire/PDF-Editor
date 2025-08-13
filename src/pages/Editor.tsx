import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui';
import PDFViewer from '../components/pdf/PDFViewer';
import EditorToolbar from '../components/pdf/EditorToolbar';
import { useDocumentStore } from '../stores/documentStore';
import { generateId } from '../utils/helpers';
import { PDF_CONFIG } from '../utils/constants';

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

interface EditHistory {
  elements: TextElement[];
  timestamp: number;
}

const Editor: React.FC = () => {
  const navigate = useNavigate();
  const { fileId } = useParams<{ fileId: string }>();
  const { documents, selectDocumentById, selectedDocument } = useDocumentStore();

  // Editor state
  const [zoom, setZoom] = useState(PDF_CONFIG.defaultZoom);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedTool, setSelectedTool] = useState<'select' | 'text'>('select');
  const [textElements, setTextElements] = useState<TextElement[]>([]);
  const [editingElementId, setEditingElementId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // History for undo/redo
  const [history, setHistory] = useState<EditHistory[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Load document when fileId changes
  useEffect(() => {
    if (fileId) {
      selectDocumentById(fileId);
    }
  }, [fileId, selectDocumentById]);

  // Document info
  const document = useMemo(() => {
    return fileId ? documents.find(doc => doc.id === fileId) : selectedDocument;
  }, [fileId, documents, selectedDocument]);

  // History management
  const saveToHistory = useCallback((elements: TextElement[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push({
      elements: JSON.parse(JSON.stringify(elements)),
      timestamp: Date.now(),
    });
    
    // Limit history to 50 items
    if (newHistory.length > 50) {
      newHistory.shift();
    } else {
      setHistoryIndex(historyIndex + 1);
    }
    
    setHistory(newHistory);
  }, [history, historyIndex]);

  // Zoom controls
  const handleZoomIn = useCallback(() => {
    setZoom(prev => Math.min(prev + PDF_CONFIG.zoomStep, PDF_CONFIG.maxZoom));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom(prev => Math.max(prev - PDF_CONFIG.zoomStep, PDF_CONFIG.minZoom));
  }, []);

  const handleZoomReset = useCallback(() => {
    setZoom(PDF_CONFIG.defaultZoom);
  }, []);

  // Page controls
  const handlePageChange = useCallback((page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  }, [totalPages]);

  // PDF viewer callbacks
  const handlePDFPageChange = useCallback((pageNumber: number) => {
    setCurrentPage(pageNumber);
  }, []);

  const handlePDFDocumentLoad = useCallback((totalPages: number) => {
    setTotalPages(totalPages);
  }, []);

  const handleTextElementClick = useCallback((x: number, y: number, pageNumber: number) => {
    if (selectedTool === 'text') {
      // Create new text element
      const newElement: TextElement = {
        id: generateId(),
        content: 'Click to edit',
        x,
        y,
        width: 100,
        height: 20,
        fontSize: 14,
        fontFamily: 'Arial',
        color: '#000000',
        rotation: 0,
        pageNumber,
        alignment: 'left',
      };

      const newElements = [...textElements, newElement];
      setTextElements(newElements);
      setEditingElementId(newElement.id); // Immediately start editing
      saveToHistory(newElements);
    }
  }, [selectedTool, textElements, saveToHistory]);

  // Text element management
  const handleElementUpdate = useCallback((updatedElement: TextElement) => {
    const newElements = textElements.map(el => 
      el.id === updatedElement.id ? updatedElement : el
    );
    setTextElements(newElements);
    saveToHistory(newElements);
  }, [textElements, saveToHistory]);

  const handleElementDelete = useCallback((elementId: string) => {
    const newElements = textElements.filter(el => el.id !== elementId);
    setTextElements(newElements);
    setEditingElementId(null);
    saveToHistory(newElements);
  }, [textElements, saveToHistory]);

  const handleElementStartEdit = useCallback((elementId: string) => {
    setEditingElementId(elementId);
  }, []);

  const handleElementFinishEdit = useCallback(() => {
    setEditingElementId(null);
  }, []);

  // Get currently selected/editing element
  const selectedElement = useMemo(() => {
    return editingElementId ? textElements.find(el => el.id === editingElementId) || null : null;
  }, [editingElementId, textElements]);

  // Handle text formatting changes
  const handleTextFormatChange = useCallback((format: Partial<TextElement>) => {
    if (selectedElement) {
      handleElementUpdate({ ...selectedElement, ...format });
    }
  }, [selectedElement, handleElementUpdate]);

  // History controls
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const handleUndo = useCallback(() => {
    if (canUndo) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setTextElements(history[newIndex].elements);
      setEditingElementId(null);
    }
  }, [canUndo, historyIndex, history]);

  const handleRedo = useCallback(() => {
    if (canRedo) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setTextElements(history[newIndex].elements);
      setEditingElementId(null);
    }
  }, [canRedo, historyIndex, history]);

  // Document actions
  const handleSave = useCallback(async () => {
    setIsSaving(true);
    try {
      // Here we would save the text elements to the document
      // For now, just simulate a save operation
      await new Promise(resolve => setTimeout(resolve, 1000));
      console.log('Saving text elements:', textElements);
    } catch (error) {
      console.error('Save failed:', error);
    } finally {
      setIsSaving(false);
    }
  }, [textElements]);

  const handleDownload = useCallback(() => {
    if (document) {
      // Trigger download from document service
      // This would generate a new PDF with the text overlays
      console.log('Downloading document with edits:', document.filename);
    }
  }, [document]);

  if (!document) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Document not found</h2>
          <p className="text-gray-600 mb-4">The requested document could not be loaded.</p>
          <Button variant="primary" icon={ArrowLeft} onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header with document name */}
      <header className="bg-white border-b border-gray-200 flex-shrink-0">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-12">
            <span className="font-medium text-gray-900 truncate">{document.filename}</span>
          </div>
        </div>
      </header>

      {/* Editor Toolbar */}
      <EditorToolbar
        onBack={() => navigate('/dashboard')}
        onSave={handleSave}
        onDownload={handleDownload}
        isSaving={isSaving}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={handleUndo}
        onRedo={handleRedo}
        zoom={zoom}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onZoomReset={handleZoomReset}
        selectedTool={selectedTool}
        onToolChange={setSelectedTool}
        hasSelectedText={!!selectedElement}
        textFormat={selectedElement ? {
          fontFamily: selectedElement.fontFamily,
          fontSize: selectedElement.fontSize,
          isBold: selectedElement.isBold || false,
          isItalic: selectedElement.isItalic || false,
          isUnderlined: selectedElement.isUnderlined || false,
          color: selectedElement.color,
          alignment: selectedElement.alignment || 'left',
        } : undefined}
        onTextFormatChange={handleTextFormatChange}
      />

      {/* Page Navigation Bar (Mobile-friendly) */}
      {totalPages > 1 && (
        <div className="bg-white border-b border-gray-200 px-4 py-2">
          <div className="flex items-center justify-center space-x-4">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded"
            >
              Previous
            </button>
            
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="pdf-content-area flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto">
          <PDFViewer
            documentId={document.id}
            onPageChange={handlePDFPageChange}
            onDocumentLoad={handlePDFDocumentLoad}
            onTextElementClick={handleTextElementClick}
            zoom={zoom}
            selectedPage={currentPage}
            selectedTool={selectedTool}
            textElements={textElements}
            editingElementId={editingElementId}
            onTextElementUpdate={handleElementUpdate}
            onTextElementDelete={handleElementDelete}
            onTextElementStartEdit={handleElementStartEdit}
            onTextElementFinishEdit={handleElementFinishEdit}
          />
        </div>
      </div>
    </div>
  );
};

export default Editor;
