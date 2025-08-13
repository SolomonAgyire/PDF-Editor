import React, { memo } from 'react';
import { Button } from '../ui';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  RotateCw, 
  Save, 
  Download, 
  Undo, 
  Redo,
  ChevronLeft,
  ChevronRight,
  Type,
  MousePointer
} from 'lucide-react';

interface PDFToolbarProps {
  // Zoom controls
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  
  // Page controls
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  
  // History controls
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  
  // Tool selection
  selectedTool: 'select' | 'text';
  onToolChange: (tool: 'select' | 'text') => void;
  
  // Document actions
  onSave: () => void;
  onDownload: () => void;
  
  // Loading states
  isSaving?: boolean;
}

const PDFToolbar: React.FC<PDFToolbarProps> = memo(({
  zoom,
  onZoomIn,
  onZoomOut,
  onZoomReset,
  currentPage,
  totalPages,
  onPageChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  selectedTool,
  onToolChange,
  onSave,
  onDownload,
  isSaving = false,
}) => {
  const zoomPercentage = Math.round(zoom * 100);

  const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const page = parseInt(e.target.value, 10);
    if (page >= 1 && page <= totalPages) {
      onPageChange(page);
    }
  };

  const canGoToPrevPage = currentPage > 1;
  const canGoToNextPage = currentPage < totalPages;

  return (
    <div className="flex items-center justify-between bg-white border-b border-gray-200 px-4 py-3">
      {/* Left section - Tools */}
      <div className="flex items-center space-x-4">
        {/* Tool Selection */}
        <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
          <Button
            variant={selectedTool === 'select' ? 'primary' : 'ghost'}
            size="sm"
            icon={MousePointer}
            onClick={() => onToolChange('select')}
            className="px-3"
          />
          <Button
            variant={selectedTool === 'text' ? 'primary' : 'ghost'}
            size="sm"
            icon={Type}
            onClick={() => onToolChange('text')}
            className="px-3"
          />
        </div>

        <div className="h-6 w-px bg-gray-300" />

        {/* History Controls */}
        <div className="flex items-center space-x-1">
          <Button
            variant="ghost"
            size="sm"
            icon={Undo}
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo"
          />
          <Button
            variant="ghost"
            size="sm"
            icon={Redo}
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo"
          />
        </div>
      </div>

      {/* Center section - Page Navigation */}
      <div className="flex items-center space-x-3">
        <Button
          variant="ghost"
          size="sm"
          icon={ChevronLeft}
          onClick={() => onPageChange(currentPage - 1)}
          disabled={!canGoToPrevPage}
          title="Previous page"
        />
        
        <div className="flex items-center space-x-2">
          <input
            type="number"
            value={currentPage}
            onChange={handlePageInputChange}
            min={1}
            max={totalPages}
            className="w-16 text-center text-sm border border-gray-300 rounded px-2 py-1"
          />
          <span className="text-sm text-gray-600">of {totalPages}</span>
        </div>

        <Button
          variant="ghost"
          size="sm"
          icon={ChevronRight}
          onClick={() => onPageChange(currentPage + 1)}
          disabled={!canGoToNextPage}
          title="Next page"
        />
      </div>

      {/* Right section - Zoom and Actions */}
      <div className="flex items-center space-x-4">
        {/* Zoom Controls */}
        <div className="flex items-center space-x-1">
          <Button
            variant="ghost"
            size="sm"
            icon={ZoomOut}
            onClick={onZoomOut}
            disabled={zoom <= 0.25}
            title="Zoom out"
          />
          
          <button
            onClick={onZoomReset}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded border-0 min-w-[60px]"
            title="Reset zoom"
          >
            {zoomPercentage}%
          </button>
          
          <Button
            variant="ghost"
            size="sm"
            icon={ZoomIn}
            onClick={onZoomIn}
            disabled={zoom >= 4.0}
            title="Zoom in"
          />
        </div>

        <div className="h-6 w-px bg-gray-300" />

        {/* Document Actions */}
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            icon={Save}
            onClick={onSave}
            disabled={isSaving}
            className={isSaving ? 'opacity-50' : ''}
          >
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
          
          <Button
            variant="primary"
            size="sm"
            icon={Download}
            onClick={onDownload}
          >
            Download
          </Button>
        </div>
      </div>
    </div>
  );
});

PDFToolbar.displayName = 'PDFToolbar';

export default PDFToolbar;
