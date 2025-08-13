import React, { useState, useRef, useEffect, useCallback } from 'react';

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

interface InlineTextEditorProps {
  element: TextElement;
  zoom: number;
  isEditing: boolean;
  onUpdate: (element: TextElement) => void;
  onStartEdit: () => void;
  onFinishEdit: () => void;
  onDelete: () => void;
}

const InlineTextEditor: React.FC<InlineTextEditorProps> = ({
  element,
  zoom,
  isEditing,
  onUpdate,
  onStartEdit,
  onFinishEdit,
  onDelete,
}) => {
  const [localContent, setLocalContent] = useState(element.content);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Update local content when element changes
  useEffect(() => {
    setLocalContent(element.content);
  }, [element.content]);

  // Auto-focus and select text when editing starts
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [isEditing]);

  // Handle finishing edit
  const handleFinishEdit = useCallback(() => {
    if (localContent.trim() === '') {
      onDelete();
    } else if (localContent !== element.content) {
      onUpdate({ ...element, content: localContent });
    }
    onFinishEdit();
  }, [localContent, element, onUpdate, onFinishEdit, onDelete]);

  // Handle keyboard events
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    e.stopPropagation();
    
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleFinishEdit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setLocalContent(element.content); // Reset to original
      onFinishEdit();
    } else if (e.key === 'Delete' && e.ctrlKey) {
      e.preventDefault();
      onDelete();
    }
  }, [handleFinishEdit, element.content, onFinishEdit, onDelete]);

  // Handle textarea blur
  const handleBlur = useCallback((e: React.FocusEvent) => {
    // Small delay to allow clicks on toolbar
    setTimeout(() => {
      if (!containerRef.current?.contains(document.activeElement)) {
        handleFinishEdit();
      }
    }, 100);
  }, [handleFinishEdit]);

  // Auto-resize textarea
  const handleInput = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const target = e.target;
    setLocalContent(target.value);
    
    // Auto-resize
    target.style.height = 'auto';
    target.style.height = target.scrollHeight + 'px';
  }, []);

  // Calculate styles
  const containerStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${element.x * zoom}px`,
    top: `${element.y * zoom}px`,
    minWidth: `${Math.max(element.width * zoom, 100)}px`,
    minHeight: `${Math.max(element.height * zoom, 20)}px`,
    fontSize: `${element.fontSize * zoom}px`,
    fontFamily: element.fontFamily,
    color: element.color,
    fontWeight: element.isBold ? 'bold' : 'normal',
    fontStyle: element.isItalic ? 'italic' : 'normal',
    textDecoration: element.isUnderlined ? 'underline' : 'none',
    textAlign: element.alignment || 'left',
    transform: `rotate(${element.rotation}deg)`,
    transformOrigin: 'top left',
    cursor: isEditing ? 'text' : 'pointer',
    zIndex: isEditing ? 1000 : 100,
  };

  const borderStyle = isEditing 
    ? '2px dashed #3b82f6' 
    : '2px dashed transparent';

  if (isEditing) {
    return (
      <div
        ref={containerRef}
        style={{
          ...containerStyle,
          border: borderStyle,
          borderRadius: '4px',
          padding: '4px',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <textarea
          ref={textareaRef}
          value={localContent}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          style={{
            width: '100%',
            minHeight: '20px',
            border: 'none',
            outline: 'none',
            resize: 'none',
            background: 'transparent',
            fontSize: 'inherit',
            fontFamily: 'inherit',
            color: 'inherit',
            fontWeight: 'inherit',
            fontStyle: 'inherit',
            textDecoration: 'inherit',
            textAlign: 'inherit',
            padding: '0',
            margin: '0',
            lineHeight: '1.2',
            overflow: 'hidden',
          }}
          placeholder="Enter text..."
        />
      </div>
    );
  }

  return (
    <div
      style={{
        ...containerStyle,
        border: borderStyle,
        borderRadius: '4px',
        padding: '4px',
        wordWrap: 'break-word',
        lineHeight: '1.2',
        userSelect: 'none',
      }}
      onClick={(e) => {
        e.stopPropagation();
        onStartEdit();
      }}
      onMouseEnter={(e) => {
        if (!isEditing) {
          e.currentTarget.style.border = '2px dashed #9ca3af';
          e.currentTarget.style.backgroundColor = 'rgba(243, 244, 246, 0.5)';
        }
      }}
      onMouseLeave={(e) => {
        if (!isEditing) {
          e.currentTarget.style.border = '2px dashed transparent';
          e.currentTarget.style.backgroundColor = 'transparent';
        }
      }}
      title="Click to edit text"
    >
      {element.content || 'Click to edit'}
    </div>
  );
};

export default InlineTextEditor;
