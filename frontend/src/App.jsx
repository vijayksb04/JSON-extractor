// Purpose: Main React root component managing app layout, upload state, extraction views, and modals.
import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { FileUpload } from './components/FileUpload';
import { ExtractionResult } from './components/ExtractionResult';
import { ArchitectureModal } from './components/ArchitectureModal';
import { SchemasModal } from './components/SchemasModal';
import { uploadDocument, uploadTextContent, checkBackendHealth } from './services/api';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function App() {
  const [theme, setTheme] = useState('light');
  const [isBackendOnline, setIsBackendOnline] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [extractionResult, setExtractionResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  
  // Modals
  const [isArchitectureOpen, setIsArchitectureOpen] = useState(false);
  const [isSchemasOpen, setIsSchemasOpen] = useState(false);
  const [selectedSchemaType, setSelectedSchemaType] = useState('Invoice');

  // Initial Theme Check & Backend Health Check
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    async function verifyHealth() {
      const isHealthy = await checkBackendHealth();
      setIsBackendOnline(isHealthy);
    }
    verifyHealth();
    const interval = setInterval(verifyHealth, 10000); // Poll health every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleOpenSchemaModal = (schemaType = 'Invoice') => {
    setSelectedSchemaType(schemaType);
    setIsSchemasOpen(true);
  };

  const handleStartUpload = async (uploadData) => {
    setIsLoading(true);
    setUploadProgress(10);
    setErrorMessage('');

    try {
      let result;
      if (uploadData.type === 'file') {
        result = await uploadDocument(uploadData.data, (percent) => {
          setUploadProgress(percent);
        });
      } else {
        result = await uploadTextContent(uploadData.data);
      }

      setExtractionResult(result);
    } catch (err) {
      console.error('Upload Error:', err);
      setErrorMessage(err.message || 'Failed to extract document. Make sure the backend server is running on port 5001.');
    } finally {
      setIsLoading(false);
      setUploadProgress(0);
    }
  };

  const handleReset = () => {
    setExtractionResult(null);
    setErrorMessage('');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Architecture Flowchart Pop-up Modal */}
      <ArchitectureModal
        isOpen={isArchitectureOpen}
        onClose={() => setIsArchitectureOpen(false)}
      />

      {/* Supported Document Schemas Modal */}
      <SchemasModal
        isOpen={isSchemasOpen}
        initialType={selectedSchemaType}
        onClose={() => setIsSchemasOpen(false)}
      />

      {/* Header Navigation Bar */}
      <Header
        theme={theme}
        onToggleTheme={handleToggleTheme}
        isBackendOnline={isBackendOnline}
        onOpenArchitecture={() => setIsArchitectureOpen(true)}
        onOpenSchemas={() => handleOpenSchemaModal('Invoice')}
      />

      {/* Main Page Container */}
      <main style={{
        flex: 1,
        padding: '3rem 1.5rem',
        maxWidth: '1200px',
        width: '100%',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {/* Error Notification Bar */}
        {errorMessage && (
          <div className="glass-panel animate-slide-up" style={{
            width: '100%',
            maxWidth: '920px',
            marginBottom: '1.5rem',
            padding: '1rem 1.5rem',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#dc2626',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <AlertCircle size={22} />
              <span style={{ fontWeight: 600, fontSize: '0.925rem' }}>{errorMessage}</span>
            </div>
            <button
              onClick={() => setErrorMessage('')}
              style={{
                background: 'none',
                border: 'none',
                color: '#dc2626',
                cursor: 'pointer',
                fontWeight: 700
              }}
            >
              Dismiss
            </button>
          </div>
        )}

        {/* View Switcher: Upload Hero vs Result View */}
        {!extractionResult ? (
          <FileUpload
            onStartUpload={handleStartUpload}
            isLoading={isLoading}
            uploadProgress={uploadProgress}
            onSelectSchema={handleOpenSchemaModal}
          />
        ) : (
          <ExtractionResult
            result={extractionResult}
            onReset={handleReset}
          />
        )}
      </main>

      {/* Footer */}
      <footer style={{
        textAlign: 'center',
        padding: '2rem 1.5rem',
        borderTop: '1px solid var(--border-color)',
        color: 'var(--text-muted)',
        fontSize: '0.875rem'
      }}>
        <p>© 2026 JSON - Extractor • Invoice and Receipt Extraction • Powered by Gemini</p>
      </footer>
    </div>
  );
}
