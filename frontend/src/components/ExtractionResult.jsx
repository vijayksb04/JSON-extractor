// Purpose: Displays extracted document JSON data, confidence metrics breakdown, and validation audit checks.
import React, { useState } from 'react';
import { 
  Check, 
  Copy, 
  Download, 
  RotateCcw, 
  ShieldCheck, 
  FileCode, 
  Table, 
  Sparkles,
  AlertTriangle,
  FileCheck
} from 'lucide-react';

export function ExtractionResult({ result, onReset }) {
  const [activeTab, setActiveTab] = useState('fields'); // 'fields' | 'json'
  const [copied, setCopied] = useState(false);

  const { document_type, confidence, data, validated_data } = result;

  const handleCopyJSON = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `extracted_${document_type || 'result'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getNumericConfidence = (score) => {
    if (score === undefined || score === null) return null;
    let val = typeof score === 'object' ? score.confidence : score;
    if (typeof val !== 'number' || isNaN(val)) return null;
    return val > 1 ? val / 100 : val;
  };

  const formatConfidence = (score) => {
    const num = getNumericConfidence(score);
    if (num === null) return 'N/A';
    return (num * 100).toFixed(1) + '%';
  };

  const getConfidenceColor = (score) => {
    const num = getNumericConfidence(score);
    if (num === null) return '#94a3b8';
    if (num >= 0.8) return '#22c55e'; // Green
    if (num >= 0.6) return '#eab308'; // Yellow
    return '#ef4444'; // Red
  };

  return (
    <div style={{ width: '100%', maxWidth: '960px', margin: '0 auto' }} className="animate-slide-up">
      {/* Top Banner & Header */}
      <div className="glass-panel" style={{
        borderRadius: 'var(--radius-lg)',
        padding: '1.75rem 2rem',
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '54px',
            height: '54px',
            borderRadius: '16px',
            background: 'var(--accent-gradient)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-md)'
          }}>
            <FileCheck size={30} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                Extraction Complete
              </h2>
              <span style={{
                background: 'var(--accent-red-light)',
                color: 'var(--accent-red)',
                fontWeight: 700,
                fontSize: '0.825rem',
                padding: '4px 12px',
                borderRadius: '999px',
                textTransform: 'capitalize'
              }}>
                {document_type || 'Document'}
              </span>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Successfully extracted and validated structured data with AI
            </p>
          </div>
        </div>

        {/* Confidence Gauge & Re-upload */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block' }}>
              CONFIDENCE SCORE
            </span>
            <div style={{
              fontSize: '1.25rem',
              fontWeight: 800,
              color: getConfidenceColor(confidence),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '0.35rem'
            }}>
              <ShieldCheck size={20} />
              {formatConfidence(confidence)}
            </div>
          </div>

          <button
            className="btn-secondary"
            onClick={onReset}
            style={{ padding: '0.6rem 1.25rem' }}
          >
            <RotateCcw size={16} />
            Convert Another
          </button>
        </div>
      </div>

      {/* Tabs & View Controls */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '1rem'
      }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setActiveTab('fields')}
            style={{
              padding: '0.5rem 1.2rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              fontFamily: 'var(--font-heading)',
              fontWeight: 600,
              fontSize: '0.9rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: activeTab === 'fields' ? 'var(--accent-red)' : 'var(--bg-tertiary)',
              color: activeTab === 'fields' ? '#fff' : 'var(--text-secondary)'
            }}
          >
            <Table size={16} />
            Structured Fields
          </button>

          <button
            onClick={() => setActiveTab('json')}
            style={{
              padding: '0.5rem 1.2rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              fontFamily: 'var(--font-heading)',
              fontWeight: 600,
              fontSize: '0.9rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: activeTab === 'json' ? 'var(--accent-red)' : 'var(--bg-tertiary)',
              color: activeTab === 'json' ? '#fff' : 'var(--text-secondary)'
            }}
          >
            <FileCode size={16} />
            Raw JSON Output
          </button>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn-secondary" onClick={handleCopyJSON}>
            {copied ? <Check size={16} style={{ color: '#22c55e' }} /> : <Copy size={16} />}
            {copied ? 'Copied!' : 'Copy JSON'}
          </button>
          <button className="btn-secondary" onClick={handleDownloadJSON}>
            <Download size={16} />
            Export JSON
          </button>
        </div>
      </div>

      {/* Main Content Pane */}
      <div className="glass-panel" style={{
        borderRadius: 'var(--radius-lg)',
        padding: '2rem',
        minHeight: '400px'
      }}>
        {activeTab === 'fields' ? (
          /* Formatted Structured Fields View */
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--text-primary)' }}>
              Extracted Parameters & Validation
            </h3>

            {data && Object.keys(data).length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '1.25rem' }}>
                {Object.entries(data).map(([key, val]) => {
                  const validatedItem = validated_data ? validated_data[key] : null;
                  const isVerified = validatedItem ? validatedItem.verified : true;

                  return (
                    <div key={key} style={{
                      background: 'var(--bg-secondary)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.15rem',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between'
                    }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                          <span style={{
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            color: 'var(--text-muted)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em'
                          }}>
                            {key.replace(/_/g, ' ')}
                          </span>
                          {isVerified ? (
                            <span style={{
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              color: '#16a34a',
                              background: 'rgba(34, 197, 94, 0.12)',
                              padding: '2px 8px',
                              borderRadius: '99px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '3px'
                            }}>
                              <Check size={12} /> Grounded
                            </span>
                          ) : (
                            <span style={{
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              color: '#ca8a04',
                              background: 'rgba(234, 179, 8, 0.12)',
                              padding: '2px 8px',
                              borderRadius: '99px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '3px'
                            }}>
                              <AlertTriangle size={12} /> Unverified
                            </span>
                          )}
                        </div>

                        <div style={{
                          fontSize: '0.95rem',
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                          fontFamily: typeof val === 'object' ? 'var(--font-mono)' : 'var(--font-sans)',
                          wordBreak: 'break-word'
                        }}>
                          {Array.isArray(val) ? (
                            <ul style={{ paddingLeft: '1.2rem', marginTop: '0.25rem' }}>
                              {val.map((item, idx) => (
                                <li key={idx} style={{ marginBottom: '0.25rem' }}>
                                  {typeof item === 'object' ? JSON.stringify(item) : String(item)}
                                </li>
                              ))}
                            </ul>
                          ) : typeof val === 'object' && val !== null ? (
                            <pre style={{ fontSize: '0.8rem', whiteSpace: 'pre-wrap' }}>
                              {JSON.stringify(val, null, 2)}
                            </pre>
                          ) : (
                            String(val ?? 'N/A')
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>No fields extracted.</p>
            )}
          </div>
        ) : (
          /* Raw Syntax Highlighted JSON View */
          <div>
            <pre style={{
              background: 'var(--bg-tertiary)',
              padding: '1.5rem',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.875rem',
              overflowX: 'auto',
              border: '1px solid var(--border-color)',
              lineHeight: 1.6
            }}>
              {JSON.stringify(data, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
