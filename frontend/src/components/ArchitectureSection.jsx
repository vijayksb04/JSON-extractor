// Purpose: Embedded section component describing pipeline processing steps and verification engine details.
import React, { useState } from 'react';
import { 
  UploadCloud, 
  FileSearch, 
  Layers, 
  Database, 
  Bot, 
  ShieldCheck, 
  BarChart3, 
  FileJson,
  ArrowRight,
  ArrowDown,
  Sparkles
} from 'lucide-react';

export function ArchitectureSection() {
  const [activeStep, setActiveStep] = useState(null);

  const pipelineSteps = [
    {
      id: 1,
      title: 'Upload PDF',
      short: 'File / Text Ingestion',
      icon: UploadCloud,
      color: '#3b82f6',
      badge: 'Input',
      details: 'Accepts PDF, DOC/DOCX, TXT files or raw text input through the Flask API endpoint (/upload).'
    },
    {
      id: 2,
      title: 'Text Extraction',
      short: 'PyPDF Parsing',
      icon: FileSearch,
      color: '#8b5cf6',
      badge: 'Parsing',
      details: 'Extracts raw text content from PDF documents using PyPDF loader while cleaning formatting noise.'
    },
    {
      id: 3,
      title: 'Document Classification',
      short: 'Domain Detection',
      icon: Layers,
      color: '#ec4899',
      badge: 'Classifier',
      details: 'Classifies document into one of 5 supported domains: Invoice, Resume, Medical, Purchase Order, or Survey.'
    },
    {
      id: 4,
      title: 'Dynamic Schema Selection',
      short: 'Pydantic & Prompt Binding',
      icon: Database,
      color: '#f59e0b',
      badge: 'Binding',
      details: 'Dynamically selects targeted Pydantic schema and domain-optimized prompt template.'
    },
    {
      id: 5,
      title: 'DeepSeek / Gemini',
      short: 'LLM Processing',
      icon: Bot,
      color: '#e11d48',
      badge: 'AI Core',
      details: 'Executes DeepSeek-V3 / Gemini model with strict JSON formatting guidelines and zero hallucination constraints.'
    },
    {
      id: 6,
      title: 'Pydantic Validation',
      short: 'Field & Type Check',
      icon: ShieldCheck,
      color: '#10b981',
      badge: 'Validation',
      details: 'Parses model output through Pydantic validators to enforce type constraints and verify values against source text.'
    },
    {
      id: 7,
      title: 'Confidence Score',
      short: 'Accuracy Calculation',
      icon: BarChart3,
      color: '#06b6d4',
      badge: 'Scoring',
      details: 'Calculates overall document confidence score based on verified grounded fields ratio.'
    },
    {
      id: 8,
      title: 'Structured JSON',
      short: 'Final JSON Output',
      icon: FileJson,
      color: '#22c55e',
      badge: 'Output',
      details: 'Delivers clean, validated JSON output ready for application integration and storage.'
    }
  ];

  return (
    <section id="architecture" style={{
      width: '100%',
      maxWidth: '1000px',
      margin: '4rem auto 2rem auto',
      scrollMarginTop: '100px'
    }}>
      {/* Section Title */}
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '0.8rem',
          fontWeight: 700,
          color: 'var(--accent-red)',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          marginBottom: '0.4rem',
          background: 'var(--accent-red-light)',
          padding: '4px 12px',
          borderRadius: '999px'
        }}>
          <Sparkles size={14} /> Pipeline Architecture
        </div>
        <h2 style={{
          fontSize: '2rem',
          fontWeight: 800,
          color: 'var(--text-primary)',
          letterSpacing: '-0.02em'
        }}>
          End-to-End Extraction Workflow
        </h2>
        <p style={{
          fontSize: '0.975rem',
          color: 'var(--text-secondary)',
          maxWidth: '560px',
          margin: '0.25rem auto 0 auto'
        }}>
          Click any stage block in the flowchart below to view technical execution details.
        </p>
      </div>

      {/* Connected Flowchart Block Grid with Flow Arrows */}
      <div className="glass-panel" style={{
        borderRadius: 'var(--radius-lg)',
        padding: '2rem 1.5rem',
        background: 'var(--bg-card)',
        boxShadow: 'var(--shadow-md)'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '1.25rem',
          alignItems: 'center'
        }}>
          {pipelineSteps.map((step, index) => {
            const StepIcon = step.icon;
            const isSelected = activeStep === index;
            const isLast = index === pipelineSteps.length - 1;

            return (
              <React.Fragment key={step.id}>
                {/* Step Card Block */}
                <div
                  onClick={() => setActiveStep(isSelected ? null : index)}
                  style={{
                    background: isSelected ? 'var(--bg-secondary)' : 'var(--bg-tertiary)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.15rem 1rem',
                    border: `1.5px solid ${isSelected ? step.color : 'var(--border-color)'}`,
                    cursor: 'pointer',
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    position: 'relative',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    boxShadow: isSelected ? `0 6px 16px ${step.color}20` : 'none'
                  }}
                >
                  {/* Step Badge Number */}
                  <span style={{
                    position: 'absolute',
                    top: '-10px',
                    left: '12px',
                    fontSize: '0.68rem',
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: '999px',
                    background: step.color,
                    color: '#fff'
                  }}>
                    {step.id}
                  </span>

                  <div style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '10px',
                    background: `${step.color}15`,
                    color: step.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '0.6rem',
                    marginTop: '0.2rem'
                  }}>
                    <StepIcon size={22} />
                  </div>

                  <h4 style={{
                    fontSize: '0.9rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    marginBottom: '0.2rem',
                    lineHeight: 1.2
                  }}>
                    {step.title}
                  </h4>

                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {step.short}
                  </p>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {/* Visual Workflow Sequential Connector Bar */}
        <div style={{
          marginTop: '1.5rem',
          padding: '0.85rem 1.25rem',
          borderRadius: 'var(--radius-md)',
          background: 'var(--bg-tertiary)',
          border: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem',
          fontSize: '0.78rem',
          fontWeight: 700,
          color: 'var(--text-secondary)'
        }}>
          {pipelineSteps.map((step, idx) => (
            <React.Fragment key={step.id}>
              <span style={{
                color: activeStep === idx ? step.color : 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                cursor: 'pointer'
              }}
              onClick={() => setActiveStep(idx)}
              >
                {step.title}
              </span>
              {idx < pipelineSteps.length - 1 && (
                <ArrowRight size={14} style={{ color: 'var(--accent-red)', opacity: 0.8 }} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Selected Step Description Drawer */}
        {activeStep !== null && (
          <div className="animate-slide-up" style={{
            marginTop: '1.25rem',
            padding: '1.25rem 1.5rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-secondary)',
            borderLeft: `4px solid ${pipelineSteps[activeStep].color}`,
            border: '1px solid var(--border-color)',
            borderLeftWidth: '5px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
              <span style={{
                fontSize: '0.7rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                padding: '2px 8px',
                borderRadius: '99px',
                background: `${pipelineSteps[activeStep].color}15`,
                color: pipelineSteps[activeStep].color
              }}>
                {pipelineSteps[activeStep].badge} Stage
              </span>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                Step {pipelineSteps[activeStep].id}: {pipelineSteps[activeStep].title}
              </h4>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {pipelineSteps[activeStep].details}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
