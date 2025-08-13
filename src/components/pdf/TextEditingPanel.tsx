import React, { memo, useCallback } from 'react';
import { Button } from '../ui';
import { X, Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';
import { FONT_CONFIG, GOOGLE_FONTS, SYSTEM_FONTS } from '../../utils/constants';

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

interface TextEditingPanelProps {
  selectedElement: TextElement | null;
  onElementUpdate: (element: TextElement) => void;
  onElementDelete: (elementId: string) => void;
  onClose: () => void;
}

const TextEditingPanel: React.FC<TextEditingPanelProps> = memo(({
  selectedElement,
  onElementUpdate,
  onElementDelete,
  onClose,
}) => {
  const handleContentChange = useCallback((content: string) => {
    if (selectedElement) {
      onElementUpdate({ ...selectedElement, content });
    }
  }, [selectedElement, onElementUpdate]);

  const handleFontFamilyChange = useCallback((fontFamily: string) => {
    if (selectedElement) {
      onElementUpdate({ ...selectedElement, fontFamily });
    }
  }, [selectedElement, onElementUpdate]);

  const handleFontSizeChange = useCallback((fontSize: number) => {
    if (selectedElement) {
      onElementUpdate({ ...selectedElement, fontSize });
    }
  }, [selectedElement, onElementUpdate]);

  const handleColorChange = useCallback((color: string) => {
    if (selectedElement) {
      onElementUpdate({ ...selectedElement, color });
    }
  }, [selectedElement, onElementUpdate]);

  const handleStyleToggle = useCallback((style: 'bold' | 'italic' | 'underlined') => {
    if (!selectedElement) return;

    const updates: Partial<TextElement> = {};
    
    switch (style) {
      case 'bold':
        updates.isBold = !selectedElement.isBold;
        break;
      case 'italic':
        updates.isItalic = !selectedElement.isItalic;
        break;
      case 'underlined':
        updates.isUnderlined = !selectedElement.isUnderlined;
        break;
    }

    onElementUpdate({ ...selectedElement, ...updates });
  }, [selectedElement, onElementUpdate]);

  const handleAlignmentChange = useCallback((alignment: 'left' | 'center' | 'right') => {
    if (selectedElement) {
      onElementUpdate({ ...selectedElement, alignment });
    }
  }, [selectedElement, onElementUpdate]);

  const handleDelete = useCallback(() => {
    if (selectedElement) {
      onElementDelete(selectedElement.id);
      onClose();
    }
  }, [selectedElement, onElementDelete, onClose]);

  if (!selectedElement) {
    return (
      <div className="w-80 bg-white border-l border-gray-200 p-6">
        <div className="text-center text-gray-500">
          <div className="text-lg mb-2">No text selected</div>
          <div className="text-sm">Click on text in the PDF to edit it</div>
        </div>
      </div>
    );
  }

  const allFonts = [
    { label: 'System Fonts', fonts: SYSTEM_FONTS },
    { label: 'Google Fonts', fonts: GOOGLE_FONTS },
  ];

  return (
    <div className="w-80 bg-white border-l border-gray-200 p-4 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Edit Text</h3>
        <Button variant="ghost" size="sm" icon={X} onClick={onClose} />
      </div>

      <div className="space-y-6">
        {/* Text Content */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Text Content
          </label>
          <textarea
            value={selectedElement.content}
            onChange={(e) => handleContentChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            rows={3}
            placeholder="Enter text content..."
          />
        </div>

        {/* Font Family */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Font Family
          </label>
          <select
            value={selectedElement.fontFamily}
            onChange={(e) => handleFontFamilyChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {allFonts.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.fonts.map((font) => (
                  <option key={font.family} value={font.family}>
                    {font.family}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        {/* Font Size */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Font Size: {selectedElement.fontSize}px
          </label>
          <input
            type="range"
            min={FONT_CONFIG.minSize}
            max={FONT_CONFIG.maxSize}
            value={selectedElement.fontSize}
            onChange={(e) => handleFontSizeChange(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>{FONT_CONFIG.minSize}px</span>
            <span>{FONT_CONFIG.maxSize}px</span>
          </div>
        </div>

        {/* Text Styles */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Text Style
          </label>
          <div className="flex space-x-2">
            <Button
              variant={selectedElement.isBold ? 'primary' : 'ghost'}
              size="sm"
              icon={Bold}
              onClick={() => handleStyleToggle('bold')}
              className="flex-1"
            />
            <Button
              variant={selectedElement.isItalic ? 'primary' : 'ghost'}
              size="sm"
              icon={Italic}
              onClick={() => handleStyleToggle('italic')}
              className="flex-1"
            />
            <Button
              variant={selectedElement.isUnderlined ? 'primary' : 'ghost'}
              size="sm"
              icon={Underline}
              onClick={() => handleStyleToggle('underlined')}
              className="flex-1"
            />
          </div>
        </div>

        {/* Text Alignment */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Alignment
          </label>
          <div className="flex space-x-2">
            <Button
              variant={selectedElement.alignment === 'left' ? 'primary' : 'ghost'}
              size="sm"
              icon={AlignLeft}
              onClick={() => handleAlignmentChange('left')}
              className="flex-1"
            />
            <Button
              variant={selectedElement.alignment === 'center' ? 'primary' : 'ghost'}
              size="sm"
              icon={AlignCenter}
              onClick={() => handleAlignmentChange('center')}
              className="flex-1"
            />
            <Button
              variant={selectedElement.alignment === 'right' ? 'primary' : 'ghost'}
              size="sm"
              icon={AlignRight}
              onClick={() => handleAlignmentChange('right')}
              className="flex-1"
            />
          </div>
        </div>

        {/* Text Color */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Text Color
          </label>
          <div className="grid grid-cols-5 gap-2 mb-3">
            {FONT_CONFIG.colors.map((color) => (
              <button
                key={color}
                onClick={() => handleColorChange(color)}
                className={`w-8 h-8 rounded border-2 ${
                  selectedElement.color === color 
                    ? 'border-primary-500 ring-2 ring-primary-200' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
          
          {/* Custom color picker */}
          <div className="flex items-center space-x-2">
            <input
              type="color"
              value={selectedElement.color}
              onChange={(e) => handleColorChange(e.target.value)}
              className="w-8 h-8 border border-gray-300 rounded cursor-pointer"
            />
            <input
              type="text"
              value={selectedElement.color}
              onChange={(e) => handleColorChange(e.target.value)}
              className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded"
              placeholder="#000000"
            />
          </div>
        </div>

        {/* Position Info */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Position
          </label>
          <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
            <div>X: {Math.round(selectedElement.x)}px</div>
            <div>Y: {Math.round(selectedElement.y)}px</div>
            <div>Width: {Math.round(selectedElement.width)}px</div>
            <div>Height: {Math.round(selectedElement.height)}px</div>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 border-t border-gray-200">
          <Button
            variant="danger"
            size="sm"
            onClick={handleDelete}
            className="w-full"
          >
            Delete Text Element
          </Button>
        </div>
      </div>
    </div>
  );
});

TextEditingPanel.displayName = 'TextEditingPanel';

export default TextEditingPanel;
