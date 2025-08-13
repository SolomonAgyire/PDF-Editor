import React, { memo, useCallback } from 'react';
import { Button, Card, CardHeader, CardTitle, CardContent } from '../ui';
import { FileText, Edit3, Download, Trash2 } from 'lucide-react';
import { formatFileSize, formatDate, truncateText } from '../../utils/helpers';
import type { DocumentFile } from '../../types/pdf.types';

interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
  id?: string;
}

interface DocumentCardProps extends BaseComponentProps {
  document: DocumentFile;
  onEdit: (fileId: string) => void;
  onDownload: (document: DocumentFile) => void;
  onDelete: (fileId: string) => void;
}

// Memoized component to prevent unnecessary re-renders
const DocumentCard: React.FC<DocumentCardProps> = memo(({
  document,
  onEdit,
  onDownload,
  onDelete,
  className
}) => {
  // Memoized handlers to prevent recreating functions on each render
  const handleEdit = useCallback(() => {
    onEdit(document.id);
  }, [document.id, onEdit]);

  const handleDownload = useCallback(() => {
    onDownload(document);
  }, [document, onDownload]);

  const handleDelete = useCallback(() => {
    onDelete(document.id);
  }, [document.id, onDelete]);

  return (
    <Card hover className={`group ${className || ''}`}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-center h-32 bg-gray-100 rounded-lg mb-4">
          <FileText className="w-16 h-16 text-gray-400" />
        </div>
        <div title={document.filename}>
          <CardTitle className="text-sm font-medium truncate">
            {truncateText(document.filename, 25)}
          </CardTitle>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="space-y-2 text-xs text-gray-500 mb-4">
          <div>Size: {formatFileSize(document.fileSize)}</div>
          <div>Uploaded: {formatDate(document.uploadDate)}</div>
          <div>Pages: {document.pageCount}</div>
        </div>
        
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="primary"
            icon={Edit3}
            onClick={handleEdit}
            className="flex-1"
          >
            Edit
          </Button>
          <Button
            size="sm"
            variant="ghost"
            icon={Download}
            onClick={handleDownload}
            className="px-2"
          />
          <Button
            size="sm"
            variant="ghost"
            icon={Trash2}
            onClick={handleDelete}
            className="px-2 text-red-600 hover:text-red-700 hover:bg-red-50"
          />
        </div>
      </CardContent>
    </Card>
  );
});

DocumentCard.displayName = 'DocumentCard';

export default DocumentCard;
