import React, { useState, useRef } from 'react';
import { 
  FileUp, 
  FileText, 
  UploadCloud, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  FolderPlus,
  Sparkles,
  AlignLeft
} from 'lucide-react';

export function FileUpload({ onStartUpload, isLoading, uploadProgress, onSelectSchema }) {
  const [activeTab, setActiveTab] = useState('file'); // 'file' | 'text'
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [pastedText, setPastedText] = useState('');
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      validateAndSetFile(file);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      validateAndSetFile(file);
    }
  };

  const validateAndSetFile = (file) => {
    const ext = file.name.split('.').pop().toLowerCase();
    if (['pdf', 'doc', 'docx', 'txt'].includes(ext)) {
      setSelectedFile(file);
    } else {
      alert('Supported file formats: PDF, DOC, DOCX, and TXT.');
    }
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = () => {
    if (activeTab === 'file') {
      if (selectedFile) {
        onStartUpload({ type: 'file', data: selectedFile });
      }
    } else {
      if (pastedText.trim().length > 0) {
        onStartUpload({ type: 'text', data: pastedText });
      }
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div style={{ width: '100%', maxWidth: '920px', margin: '0 auto' }}>
      {/* Title Section */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <h1 style={{
          fontSize: '2.75rem',
          fontWeight: 800,
          color: 'var(--text-primary)',
          marginBottom: '0.75rem',
          lineHeight: 1.15
        }}>
          PDF to <span style={{ color: 'var(--accent-red)' }}>Structured Data</span> Converter
        </h1>
        <p style={{
          fontSize: '1.15rem',
          color: 'var(--text-secondary)',
          maxWidth: '640px',
          margin: '0 auto',
          fontWeight: 400
        }}>
          Convert your PDF, DOC, and Text documents into clean, validated JSON with high-precision AI models.
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '0.5rem',
        marginBottom: '1.5rem'
      }}>
        <button
          onClick={() => setActiveTab('file')}
          style={{
            padding: '0.6rem 1.4rem',
            borderRadius: '999px',
            border: 'none',
            fontFamily: 'var(--font-heading)',
            fontWeight: 600,
            fontSize: '0.925rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: activeTab === 'file' ? 'var(--accent-red)' : 'var(--bg-tertiary)',
            color: activeTab === 'file' ? '#fff' : 'var(--text-secondary)',
            transition: 'all 0.2s ease',
            boxShadow: activeTab === 'file' ? 'var(--shadow-md)' : 'none'
          }}
        >
          <FileUp size={18} />
          Upload File (PDF / DOC / TXT)
        </button>

        <button
          onClick={() => setActiveTab('text')}
          style={{
            padding: '0.6rem 1.4rem',
            borderRadius: '999px',
            border: 'none',
            fontFamily: 'var(--font-heading)',
            fontWeight: 600,
            fontSize: '0.925rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: activeTab === 'text' ? 'var(--accent-red)' : 'var(--bg-tertiary)',
            color: activeTab === 'text' ? '#fff' : 'var(--text-secondary)',
            transition: 'all 0.2s ease',
            boxShadow: activeTab === 'text' ? 'var(--shadow-md)' : 'none'
          }}
        >
          <AlignLeft size={18} />
          Direct Text Input
        </button>
      </div>

      {/* Main Upload Card */}
      <div className="glass-panel" style={{
        borderRadius: 'var(--radius-lg)',
        padding: '2.5rem 2rem',
        textAlign: 'center',
        position: 'relative',
        border: `2px dashed ${isDragging ? 'var(--accent-red)' : 'var(--border-color)'}`,
        background: isDragging ? 'var(--accent-red-light)' : 'var(--bg-card)',
        transition: 'all 0.25s ease',
        boxShadow: 'var(--shadow-lg)'
      }}>
        {activeTab === 'file' ? (
          /* File Upload View */
          <div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf,.doc,.docx,.txt"
              style={{ display: 'none' }}
              id="file-upload-input"
            />

            {!selectedFile ? (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                style={{ padding: '1.5rem 0' }}
              >
                {/* Big Action Red Button */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem'
                }}>
                  <button
                    className="btn-primary"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading}
                    style={{
                      fontSize: '1.35rem',
                      padding: '1.25rem 3.5rem',
                      borderRadius: '16px',
                      background: 'var(--accent-gradient)',
                      boxShadow: '0 12px 25px rgba(225, 29, 72, 0.35)'
                    }}
                  >
                    <FolderPlus size={28} />
                    Select PDF file
                  </button>
                </div>

                <p style={{
                  fontSize: '1rem',
                  color: 'var(--text-muted)',
                  fontWeight: 500,
                  marginTop: '0.75rem'
                }}>
                  or drop PDF, DOC, or TXT file here
                </p>
              </div>
            ) : (
              /* Selected File Preview Card */
              <div style={{
                background: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-md)',
                padding: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                border: '1px solid var(--border-color)',
                maxWidth: '600px',
                margin: '0 auto 1.5rem auto'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', textAlign: 'left' }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    background: 'var(--accent-red-light)',
                    color: 'var(--accent-red)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <FileText size={26} />
                  </div>
                  <div>
                    <h4 style={{
                      fontSize: '1rem',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                      wordBreak: 'break-all'
                    }}>
                      {selectedFile.name}
                    </h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {formatFileSize(selectedFile.size)} • Ready for extraction
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleClearFile}
                  disabled={isLoading}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: '8px',
                    borderRadius: '50%',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <X size={20} />
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Text Input View */
          <div style={{ textAlign: 'left' }}>
            <label style={{
              display: 'block',
              fontWeight: 600,
              marginBottom: '0.5rem',
              color: 'var(--text-primary)'
            }}>
              Paste Raw Document Text:
            </label>
            <textarea
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="Paste raw invoice text, resume details, purchase order summary, or medical notes..."
              rows={8}
              disabled={isLoading}
              style={{
                width: '100%',
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.9rem',
                resize: 'vertical',
                outline: 'none'
              }}
            />
          </div>
        )}

        {/* Action / Extract Button */}
        {(selectedFile || (activeTab === 'text' && pastedText.trim().length > 0)) && (
          <div style={{ marginTop: '1.5rem' }}>
            <button
              className="btn-primary animate-slide-up"
              onClick={handleSubmit}
              disabled={isLoading}
              style={{ width: '100%', maxWidth: '400px', justifyContent: 'center' }}
            >
              {isLoading ? (
                <>
                  <Sparkles size={20} className="spin-icon" style={{ animation: 'spinSlow 2s linear infinite' }} />
                  Extracting Structured Data... ({uploadProgress}%)
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  Extract Structured Data Now
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Supported Document Types Cards */}
      <div style={{
        marginTop: '3rem',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: '1rem',
        textAlign: 'center'
      }}>
        {['Invoice', 'Resume', 'Medical Record', 'Purchase Order', 'Survey Response'].map((type) => (
          <div
            key={type}
            className="glass-panel"
            onClick={() => onSelectSchema && onSelectSchema(type)}
            style={{
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.875rem',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <CheckCircle2 size={16} style={{ color: 'var(--accent-red)' }} />
            {type}
          </div>
        ))}
      </div>
    </div>
  );
}
