import React, { memo } from 'react';
import { Button } from '../ui';
import { 
  ArrowLeft,
  Save, 
  Download, 
  Undo, 
  Redo,
  ZoomIn,
  ZoomOut,
  Type,
  MousePointer,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Palette
} from 'lucide-react';
import { FONT_CONFIG, SYSTEM_FONTS, GOOGLE_FONTS } from '../../utils/constants';

interface EditorToolbarProps {
  // Navigation
  onBack: () => void;
  
  // Document actions
  onSave: () => void;
  onDownload: () => void;
  isSaving?: boolean;
  
  // History controls
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  
  // Zoom controls
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  
  // Tool selection
  selectedTool: 'select' | 'text';
  onToolChange: (tool: 'select' | 'text') => void;
  
  // Text formatting (when text is selected)
  hasSelectedText: boolean;
  textFormat?: {
    fontFamily: string;
    fontSize: number;
    isBold: boolean;
    isItalic: boolean;
    isUnderlined: boolean;
    color: string;
    alignment: 'left' | 'center' | 'right';
  };
  onTextFormatChange: (format: Partial<{
    fontFamily: string;
    fontSize: number;
    isBold: boolean;
    isItalic: boolean;
    isUnderlined: boolean;
    color: string;
    alignment: 'left' | 'center' | 'right';
  }>) => void;
}

const EditorToolbar: React.FC<EditorToolbarProps> = memo(({
  onBack,
  onSave,
  onDownload,
  isSaving = false,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  zoom,
  onZoomIn,
  onZoomOut,
  onZoomReset,
  selectedTool,
  onToolChange,
  hasSelectedText,
  textFormat,
  onTextFormatChange,
}) => {
  const zoomPercentage = Math.round(zoom * 100);
  
  const allFonts = [
    ...SYSTEM_FONTS.map(f => f.family),
    ...GOOGLE_FONTS.map(f => f.family),
  ];

  return (
    <div className="bg-white border-b border-gray-200 shadow-sm">
      {/* Main toolbar */}
      <div className="flex items-center justify-between px-4 py-2 min-h-[56px]">
        {/* Left section - Navigation & Document */}
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={onBack} className="shrink-0">
            <span className="hidden sm:inline">Back</span>
          </Button>
          
          <div className="hidden sm:block h-6 w-px bg-gray-300" />
          
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              icon={Save}
              onClick={onSave}
              disabled={isSaving}
              className="shrink-0"
            >
              <span className="hidden md:inline">{isSaving ? 'Saving...' : 'Save'}</span>
            </Button>
            
            <Button
              variant="primary"
              size="sm"
              icon={Download}
              onClick={onDownload}
              className="shrink-0"
            >
              <span className="hidden md:inline">Download</span>
            </Button>
          </div>
        </div>

        {/* Center section - Tools & Formatting (when text selected) */}
        <div className="flex items-center space-x-4 overflow-x-auto">
          {/* Tool selection */}
          <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1 shrink-0">
            <Button
              variant={selectedTool === 'select' ? 'primary' : 'ghost'}
              size="sm"
              icon={MousePointer}
              onClick={() => onToolChange('select')}
              className="px-2"
              title="Select Tool"
            />
            <Button
              variant={selectedTool === 'text' ? 'primary' : 'ghost'}
              size="sm"
              icon={Type}
              onClick={() => onToolChange('text')}
              className="px-2"
              title="Add Text"
            />
          </div>

          {/* Text formatting (show when text is selected) */}
          {hasSelectedText && textFormat && (
            <>
              <div className="h-6 w-px bg-gray-300" />
              
              {/* Font and Size */}
              <div className="flex items-center space-x-2 shrink-0">
                <select
                  value={textFormat.fontFamily}
                  onChange={(e) => onTextFormatChange({ fontFamily: e.target.value })}
                  className="text-sm border border-gray-300 rounded px-2 py-1 bg-white min-w-[120px]"
                >
                  {allFonts.map((font) => (
                    <option key={font} value={font}>
                      {font}
                    </option>
                  ))}
                </select>
                
                <input
                  type="number"
                  value={textFormat.fontSize}
                  onChange={(e) => onTextFormatChange({ fontSize: Number(e.target.value) })}
                  min={FONT_CONFIG.minSize}
                  max={FONT_CONFIG.maxSize}
                  className="text-sm border border-gray-300 rounded px-2 py-1 w-16 text-center"
                />
              </div>

              {/* Text style buttons */}
              <div className="flex items-center space-x-1 shrink-0">
                <Button
                  variant={textFormat.isBold ? 'primary' : 'ghost'}
                  size="sm"
                  icon={Bold}
                  onClick={() => onTextFormatChange({ isBold: !textFormat.isBold })}
                  className="px-2"
                  title="Bold"
                />
                <Button
                  variant={textFormat.isItalic ? 'primary' : 'ghost'}
                  size="sm"
                  icon={Italic}
                  onClick={() => onTextFormatChange({ isItalic: !textFormat.isItalic })}
                  className="px-2"
                  title="Italic"
                />
                <Button
                  variant={textFormat.isUnderlined ? 'primary' : 'ghost'}
                  size="sm"
                  icon={Underline}
                  onClick={() => onTextFormatChange({ isUnderlined: !textFormat.isUnderlined })}
                  className="px-2"
                  title="Underline"
                />
              </div>

              {/* Alignment */}
              <div className="flex items-center space-x-1 shrink-0">
                <Button
                  variant={textFormat.alignment === 'left' ? 'primary' : 'ghost'}
                  size="sm"
                  icon={AlignLeft}
                  onClick={() => onTextFormatChange({ alignment: 'left' })}
                  className="px-2"
                  title="Align Left"
                />
                <Button
                  variant={textFormat.alignment === 'center' ? 'primary' : 'ghost'}
                  size="sm"
                  icon={AlignCenter}
                  onClick={() => onTextFormatChange({ alignment: 'center' })}
                  className="px-2"
                  title="Align Center"
                />
                <Button
                  variant={textFormat.alignment === 'right' ? 'primary' : 'ghost'}
                  size="sm"
                  icon={AlignRight}
                  onClick={() => onTextFormatChange({ alignment: 'right' })}
                  className="px-2"
                  title="Align Right"
                />
              </div>

              {/* Color */}
              <div className="flex items-center space-x-1 shrink-0">
                <div className="relative">
                  <input
                    type="color"
                    value={textFormat.color}
                    onChange={(e) => onTextFormatChange({ color: e.target.value })}
                    className="w-8 h-8 border border-gray-300 rounded cursor-pointer"
                    title="Text Color"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right section - History & Zoom */}
        <div className="flex items-center space-x-3">
          {/* History */}
          <div className="flex items-center space-x-1 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              icon={Undo}
              onClick={onUndo}
              disabled={!canUndo}
              title="Undo"
              className="px-2"
            />
            <Button
              variant="ghost"
              size="sm"
              icon={Redo}
              onClick={onRedo}
              disabled={!canRedo}
              title="Redo"
              className="px-2"
            />
          </div>

          <div className="hidden sm:block h-6 w-px bg-gray-300" />

          {/* Zoom */}
          <div className="flex items-center space-x-1 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              icon={ZoomOut}
              onClick={onZoomOut}
              disabled={zoom <= 0.25}
              title="Zoom Out"
              className="px-2"
            />
            
            <button
              onClick={onZoomReset}
              className="px-2 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded border-0 min-w-[50px]"
              title="Reset Zoom"
            >
              {zoomPercentage}%
            </button>
            
            <Button
              variant="ghost"
              size="sm"
              icon={ZoomIn}
              onClick={onZoomIn}
              disabled={zoom >= 4.0}
              title="Zoom In"
              className="px-2"
            />
          </div>
        </div>
      </div>
    </div>
  );
});

EditorToolbar.displayName = 'EditorToolbar';

export default EditorToolbar;
