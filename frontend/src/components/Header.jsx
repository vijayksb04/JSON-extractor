// Purpose: Renders application header navigation bar with branding, theme toggles, and status badges.
import React from 'react';
import { FileText, Cpu, Moon, Sun, ShieldCheck, Wifi, WifiOff } from 'lucide-react';

export function Header({ theme, onToggleTheme, isBackendOnline, onOpenArchitecture, onOpenSchemas }) {
  return (
    <header className="glass-panel" style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      borderBottom: '1px solid var(--border-color)',
      padding: '0.85rem 1.75rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    }}>
      {/* Brand Logo & Name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{
          width: '42px',
          height: '42px',
          borderRadius: '12px',
          background: 'var(--accent-gradient)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'content',
          padding: '8px',
          color: '#fff',
          boxShadow: 'var(--shadow-md)',
        }}>
          <FileText size={26} strokeWidth={2.2} />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{
              fontFamily: 'var(--font-heading)',
              fontWeight: 800,
              fontSize: '1.4rem',
              letterSpacing: '-0.03em',
              color: 'var(--text-primary)',
            }}>
              JSON<span style={{ color: 'var(--accent-red)' }}> — EXTRACTOR</span>
            </span>

          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Structured Extraction Pipeline</p>
        </div>
      </div>

      {/* Navigation Tools */}
      <nav className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: '1.75rem' }}>
        <a href="#extract" style={{
          fontWeight: 600,
          fontSize: '0.875rem',
          color: 'var(--text-primary)',
          textDecoration: 'none',
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          display: 'flex',
          alignItems: 'center',
          gap: '0.35rem',
        }}>
          <Cpu size={16} style={{ color: 'var(--accent-red)' }} />
          PDF Extractor
        </a>
        
        <button 
          onClick={onOpenSchemas}
          style={{
            background: 'none',
            border: 'none',
            fontFamily: 'inherit',
            fontWeight: 600,
            fontSize: '0.875rem',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem'
          }}
        >
          Supported Schemas
        </button>

        <button 
          onClick={onOpenArchitecture}
          style={{
            background: 'none',
            border: 'none',
            fontFamily: 'inherit',
            fontWeight: 600,
            fontSize: '0.875rem',
            color: 'var(--accent-red)',
            cursor: 'pointer',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem'
          }}
        >
          <ShieldCheck size={16} />
          Architecture
        </button>
      </nav>

      {/* Controls & Server Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {/* Backend Status Indicator */}
        <div title={isBackendOnline ? "Backend Server Connected (Port 5001)" : "Backend Offline"} style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          fontSize: '0.78rem',
          fontWeight: 600,
          padding: '4px 10px',
          borderRadius: '99px',
          background: isBackendOnline ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)',
          color: isBackendOnline ? '#16a34a' : '#dc2626',
          border: `1px solid ${isBackendOnline ? 'rgba(34, 197, 94, 0.25)' : 'rgba(239, 68, 68, 0.25)'}`
        }}>
          {isBackendOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
          <span>{isBackendOnline ? 'API Connected' : 'API Offline'}</span>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={onToggleTheme}
          aria-label="Toggle dark/light theme"
          style={{
            background: 'var(--bg-tertiary)',
            border: '1px solid var(--border-color)',
            color: 'var(--text-primary)',
            padding: '8px',
            borderRadius: '10px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s ease',
          }}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
