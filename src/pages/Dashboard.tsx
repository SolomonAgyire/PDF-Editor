import React, { useEffect, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, CardContent, Alert } from '../components/ui';
import DocumentCard from '../components/ui/DocumentCard';
import { PageLayout } from '../components/common/Layout';
import { Upload, FileText, Plus, Trash2, HardDrive } from 'lucide-react';
// formatFileSize, formatDate, truncateText are now used in DocumentCard component
import type { DocumentFile } from '../types/pdf.types';
import { documentService } from '../services/documentService';
import { useDocumentStore } from '../stores/documentStore';
import { storageUtils } from '../utils/helpers';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [storageInfo, setStorageInfo] = useState<{ used: number; total: number; available: number } | null>(null);
  const [showStorageModal, setShowStorageModal] = useState(false);
  
  // Use global store
  const {
    documents,
    isLoading,
    isUploading,
    error,
    loadDocuments,
    uploadDocument,
    deleteDocument,
    clearError,
  } = useDocumentStore();

  // Load documents and storage info on component mount
  useEffect(() => {
    loadDocuments();
    loadStorageInfo();
  }, [loadDocuments]);

  const loadStorageInfo = async () => {
    try {
      const info = await storageUtils.getStorageInfo();
      setStorageInfo(info);
    } catch (error) {
      console.error('Failed to load storage info:', error);
    }
  };

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    await uploadDocument(file);
    
    // Refresh storage info after upload
    await loadStorageInfo();
    
    // Clear the input
    event.target.value = '';
  }, [uploadDocument]);

  const handleEditFile = useCallback((fileId: string) => {
    navigate(`/editor/${fileId}`);
  }, [navigate]);

  const handleDeleteFile = useCallback(async (fileId: string) => {
    const confirmed = window.confirm('Are you sure you want to delete this document?');
    if (confirmed) {
      try {
        await deleteDocument(fileId);
        // Refresh storage info after deletion
        await loadStorageInfo();
      } catch (error) {
        console.error('Failed to delete document:', error);
        // If it's a storage error, try to clear some space and retry
        if (error instanceof Error && error.message.includes('quota')) {
          const cleared = storageUtils.clearStorageSpace();
          if (cleared) {
            try {
              await deleteDocument(fileId);
              await loadStorageInfo();
            } catch (retryError) {
              console.error('Failed to delete even after clearing space:', retryError);
            }
          }
        }
      }
    }
  }, [deleteDocument]);

  const handleDownloadFile = useCallback((doc: DocumentFile) => {
    console.log('Starting download for:', doc.filename);
    
    const fileContent = documentService.getFileContent(doc.id);
    
    if (!fileContent) {
      console.error('File content not found for document:', doc.id);
      alert('File content not found. Please try uploading the document again.');
      return;
    }

    try {
      console.log('File content length:', fileContent.length);
      
      let base64Data: string;
      
      // Check if the content already has the data URL prefix
      if (fileContent.startsWith('data:application/pdf;base64,')) {
        base64Data = fileContent.split(',')[1];
      } else {
        // If it's just base64 data, use it directly
        base64Data = fileContent;
      }
      
      console.log('Base64 data length:', base64Data.length);
      
      // Convert base64 to blob
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      
      console.log('Blob created, size:', blob.size);
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = doc.filename;
      link.style.display = 'none';
      
      // Add to DOM and trigger download
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }, 100);
      
      console.log('Download initiated for:', doc.filename);
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download the file. Please try again later');
    }
  }, []);

  const handleClearStorage = useCallback(async () => {
    const confirmed = window.confirm(
      'This will delete ALL documents and clear all storage. This action cannot be undone. Are you sure?'
    );
    
    if (confirmed) {
      try {
        storageUtils.clearAllData();
        // Reload the page to reset the application state
        window.location.reload();
      } catch (error) {
        console.error('Failed to clear storage:', error);
        alert('Failed to clear storage. Please try again.');
      }
    }
  }, []);

  const getStorageUsagePercentage = () => {
    if (!storageInfo) return 0;
    return (storageInfo.used / storageInfo.total) * 100;
  };

  const getStorageColor = () => {
    const percentage = getStorageUsagePercentage();
    if (percentage > 90) return 'text-red-600 bg-red-100';
    if (percentage > 75) return 'text-yellow-600 bg-yellow-100';
    return 'text-green-600 bg-green-100';
  };

  const headerActions = (
    <>
      <span className="text-sm text-gray-500">
        {documents.length} document{documents.length !== 1 ? 's' : ''}
      </span>
      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
        <span className="text-primary-600 font-medium text-sm">U</span>
      </div>
    </>
  );

  return (
    <PageLayout
      headerTitle="PDFEditor Pro"
      headerActions={headerActions}
    >
        {/* Storage Usage Section */}
        {storageInfo && (
          <div className="mb-6 space-y-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <HardDrive className="w-5 h-5 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">Storage Usage</span>
                  </div>
                  <div className="flex items-center space-x-4">
                                         <div className="text-right">
                       <div className="text-sm text-gray-600">
                         {storageUtils.formatBytes(storageInfo.used)} / {storageUtils.formatBytes(storageInfo.total)}
                       </div>
                       <div className="text-xs text-gray-500">
                         {storageUtils.formatBytes(storageInfo.available)} available
                       </div>
                       <button
                         onClick={() => {
                           const breakdown = storageUtils.getStorageBreakdown();
                           console.log('Storage Breakdown:', breakdown);
                           alert(`Storage Breakdown:\n${breakdown.map(item => 
                             `${item.category}: ${item.sizeFormatted} (${item.items} items)`
                           ).join('\n')}`);
                         }}
                         className="text-xs text-blue-500 hover:text-blue-700 underline"
                       >
                         View Details
                       </button>
                     </div>
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStorageColor()}`}>
                      {getStorageUsagePercentage().toFixed(1)}%
                    </div>
                                         {getStorageUsagePercentage() > 75 && (
                       <div className="flex space-x-2">
                         <Button
                           variant="ghost"
                           size="sm"
                           onClick={() => {
                             const cleared = storageUtils.clearLargestItems(3);
                             if (cleared) {
                               loadStorageInfo();
                               alert('Cleared largest storage items. Please refresh the page.');
                             }
                           }}
                           className="text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50"
                         >
                           <Trash2 className="w-4 h-4 mr-1" />
                           Clear Large Items
                         </Button>
                         <Button
                           variant="ghost"
                           size="sm"
                           onClick={handleClearStorage}
                           className="text-red-600 hover:text-red-700 hover:bg-red-50"
                         >
                           <Trash2 className="w-4 h-4 mr-1" />
                           Clear All
                         </Button>
                       </div>
                     )}
                  </div>
                </div>
                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${
                      getStorageUsagePercentage() > 90 ? 'bg-red-500' :
                      getStorageUsagePercentage() > 75 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${Math.min(getStorageUsagePercentage(), 100)}%` }}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Storage Warning */}
            {getStorageUsagePercentage() > 75 && (
              <Alert
                type={getStorageUsagePercentage() > 90 ? 'error' : 'warning'}
                title={getStorageUsagePercentage() > 90 ? 'Storage Full' : 'Storage Warning'}
              >
                <div className="space-y-2">
                  <p>
                    {getStorageUsagePercentage() > 90 
                      ? 'Your storage is nearly full. You may not be able to upload new documents.'
                      : 'Your storage is getting full. Consider deleting some documents.'
                    }
                  </p>
                  <div className="text-xs">
                    <p className="font-medium">Available actions:</p>
                    <ul className="list-disc list-inside mt-1 space-y-1">
                      <li>Delete unused documents</li>
                      <li>Upload smaller files (under 5MB)</li>
                      <li>Use the "Clear All" button to reset storage</li>
                    </ul>
                  </div>
                </div>
              </Alert>
            )}
          </div>
        )}

        {/* Upload Section */}
        <div className="mb-8">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-400 transition-colors">
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Upload your PDF document
            </h3>
            <p className="text-gray-500 mb-4">
              Drag and drop a PDF file here, or click to browse (max 10MB)
            </p>
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileUpload}
              className="hidden"
              id="pdf-upload"
              disabled={isUploading}
            />
            <label htmlFor="pdf-upload" className="cursor-pointer inline-block">
              <div className={`inline-flex items-center justify-center px-4 py-2 font-medium rounded-lg transition-colors ${
                isUploading 
                  ? 'bg-gray-400 text-white cursor-not-allowed' 
                  : 'bg-primary-600 text-white hover:bg-primary-700'
              }`}>
                {isUploading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Uploading...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    Choose PDF File
                  </>
                )}
              </div>
            </label>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6">
            <Alert
              type="error"
              title="Upload Error"
              onClose={clearError}
            >
              <div className="space-y-2">
                <p>{error}</p>
                                 {error.includes('quota') && (
                   <div className="text-xs">
                     <p className="font-medium">To resolve this issue:</p>
                     <ul className="list-disc list-inside mt-1 space-y-1">
                       <li>Delete some existing documents to free up space</li>
                       <li>Try uploading a smaller file (under 5MB)</li>
                       <li>Use the "Clear All" button above to reset storage</li>
                       <li>Refresh the page if the error persists</li>
                     </ul>
                   </div>
                 )}
              </div>
            </Alert>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-2 text-gray-500">Loading documents...</p>
          </div>
        )}

        {/* Documents Grid */}
        {!isLoading && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Your Documents</h2>
            
            {documents.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No documents yet</h3>
                <p className="text-gray-500">Upload your first PDF to get started</p>
              </CardContent>
            </Card>
                      ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {documents.map((document) => (
                  <DocumentCard
                    key={document.id}
                    document={document}
                    onEdit={handleEditFile}
                    onDownload={handleDownloadFile}
                    onDelete={handleDeleteFile}
                  />
                ))}
              </div>
            )}
          </div>
        )}
    </PageLayout>
  );
};

export default Dashboard;
