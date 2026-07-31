// Purpose: Modal component visualizing the end-to-end architecture pipeline and extraction flowchart.
import React, { useState } from 'react';
import { 
  X, 
  UploadCloud, 
  FileSearch, 
  Layers, 
  Database, 
  Bot, 
  ShieldCheck, 
  BarChart3, 
  FileJson,
  ArrowDown,
  ArrowRight,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

export function ArchitectureModal({ isOpen, onClose }) {
  const [activeStep, setActiveStep] = useState(0);

  if (!isOpen) return null;

  const pipelineSteps = [
    {
      id: 1,
      title: 'Upload PDF',
      short: 'File / Text Ingestion',
      icon: UploadCloud,
      color: '#3b82f6',
      badge: 'Input Stage',
      details: 'Accepts PDF, DOC/DOCX, TXT files or raw text input through the Flask API endpoint (`/upload`) with file validation.'
    },
    {
      id: 2,
      title: 'Text Extraction',
      short: 'PyPDF Parsing',
      icon: FileSearch,
      color: '#8b5cf6',
      badge: 'ETL Stage',
      details: 'Extracts clean textual contents from binary PDFs using PyPDF Loader and removes unnecessary formatting noise.'
    },
    {
      id: 3,
      title: 'Document Classification',
      short: 'Type Detection',
      icon: Layers,
      color: '#ec4899',
      badge: 'Classification',
      details: 'Classifies document into one of the supported financial document domains: Invoice or Receipt.'
    },
    {
      id: 4,
      title: 'Dynamic Schema Selection',
      short: 'Schema & Prompt Binding',
      icon: Database,
      color: '#f59e0b',
      badge: 'Orchestration',
      details: 'Dynamically selects the matching Pydantic schema (e.g. Invoice, Receipt) and domain-tailored prompt template.'
    },
    {
      id: 5,
      title: 'Gemini 2.5 Flash',
      short: 'LLM Extraction Engine',
      icon: Bot,
      color: '#e11d48',
      badge: 'AI Core',
      details: 'Executes Gemini 2.5 Flash with strict OpenAPI JSON schema enforcement, vision support, and zero hallucination rules.'
    },
    {
      id: 6,
      title: 'Pydantic Validation',
      short: 'Field & Type Verification',
      icon: ShieldCheck,
      color: '#10b981',
      badge: 'Validation',
      details: 'Parses raw model JSON through Pydantic validators to enforce type constraints and verifies extracted values against grounded source text.'
    },
    {
      id: 7,
      title: 'Confidence Score',
      short: 'Accuracy Calculation',
      icon: BarChart3,
      color: '#06b6d4',
      badge: 'Scoring',
      details: 'Calculates overall document confidence score based on verified grounded fields ratio and schema compliance.'
    },
    {
      id: 8,
      title: 'Structured JSON',
      short: 'Final Output Payload',
      icon: FileJson,
      color: '#22c55e',
      badge: 'Output Stage',
      details: 'Returns formatted JSON payload complete with confidence score, grounded field statuses, and document metadata.'
    }
  ];

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 100,
      background: 'rgba(15, 23, 42, 0.75)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem',
      overflowY: 'auto'
    }}>
      <div className="glass-panel animate-slide-up" style={{
        width: '100%',
        maxWidth: '1050px',
        maxHeight: '90vh',
        borderRadius: 'var(--radius-lg)',
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-lg)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        {/* Modal Header */}
        <div style={{
          padding: '1.5rem 2rem',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--bg-card)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: 'var(--accent-gradient)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <Sparkles size={22} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                Pipeline Architecture & Data Flow
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                End-to-End Structured Information Extraction Architecture
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-primary)',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s ease'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Content - Flowchart & Steps */}
        <div style={{ padding: '2rem', overflowY: 'auto' }}>
          {/* Visual Step-by-Step Flowchart */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '1.25rem',
            marginBottom: '2rem'
          }}>
            {pipelineSteps.map((step, index) => {
              const StepIcon = step.icon;
              const isActive = activeStep === index;

              return (
                <div
                  key={step.id}
                  onClick={() => setActiveStep(index)}
                  style={{
                    background: isActive ? 'var(--bg-card)' : 'var(--bg-tertiary)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.25rem 1rem',
                    border: `2px solid ${isActive ? step.color : 'var(--border-color)'}`,
                    cursor: 'pointer',
                    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow: isActive ? `0 8px 20px ${step.color}25` : 'none',
                    position: 'relative',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center'
                  }}
                >
                  {/* Step Number Badge */}
                  <div style={{
                    position: 'absolute',
                    top: '-10px',
                    left: '12px',
                    fontSize: '0.725rem',
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: '999px',
                    background: step.color,
                    color: '#fff'
                  }}>
                    STEP {step.id}
                  </div>

                  <div style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '12px',
                    background: `${step.color}15`,
                    color: step.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '0.75rem',
                    marginTop: '0.35rem'
                  }}>
                    <StepIcon size={24} />
                  </div>

                  <h4 style={{
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    marginBottom: '0.25rem'
                  }}>
                    {step.title}
                  </h4>

                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {step.short}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Active Step Detailed Explanation */}
          <div className="glass-panel animate-slide-up" style={{
            borderRadius: 'var(--radius-md)',
            padding: '1.5rem 1.75rem',
            background: 'var(--bg-card)',
            borderLeft: `5px solid ${pipelineSteps[activeStep].color}`
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  padding: '3px 10px',
                  borderRadius: '99px',
                  background: `${pipelineSteps[activeStep].color}15`,
                  color: pipelineSteps[activeStep].color
                }}>
                  {pipelineSteps[activeStep].badge}
                </span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Stage {pipelineSteps[activeStep].id}: {pipelineSteps[activeStep].title}
                </h3>
              </div>
            </div>

            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              {pipelineSteps[activeStep].details}
            </p>
          </div>
        </div>

        {/* Footer Close */}
        <div style={{
          padding: '1rem 2rem',
          borderTop: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'flex-end',
          background: 'var(--bg-card)'
        }}>
          <button className="btn-secondary" onClick={onClose}>
            Close Architecture
          </button>
        </div>
      </div>
    </div>
  );
}
