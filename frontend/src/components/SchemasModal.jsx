import React, { useState } from 'react';
import { 
  X, 
  FileText, 
  Receipt, 
  Stethoscope, 
  ShoppingCart, 
  ClipboardList,
  CheckCircle2,
  Copy,
  Check,
  Code
} from 'lucide-react';

export function SchemasModal({ isOpen, onClose, initialType = 'Resume' }) {
  const [selectedSchema, setSelectedSchema] = useState(initialType);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const schemaDefinitions = [
    {
      id: 'Resume',
      name: 'Resume / CV',
      icon: FileText,
      color: '#3b82f6',
      description: 'Parses candidate profile details, contact information, work history, and tech stack skills.',
      exampleJSON: {
        full_name: "John Doe",
        email: "johndoe@example.com",
        phone: "+1 (555) 019-2834",
        location: "San Francisco, CA, USA",
        education: [
          "Bachelor of Science in Computer Science - State University (3.9 GPA)"
        ],
        experience: [
          "Senior Software Engineer - Tech Solutions Inc. (2022 - Present)",
          "Full Stack Developer Intern - Innovation Labs (2021 - 2022)"
        ],
        skills: ["Python", "JavaScript", "TypeScript", "React.js", "Node.js", "Docker", "REST APIs"],
        projects: [
          "AI Document Processing Pipeline",
          "Distributed Rate Limiter Service"
        ]
      }
    },
    {
      id: 'Invoice',
      name: 'Invoice',
      icon: Receipt,
      color: '#e11d48',
      description: 'Extracts billing identifiers, monetary subtotals, tax rates, vendor metadata, and itemized lines.',
      exampleJSON: {
        invoice_number: "INV-2026-0891",
        invoice_date: "2026-07-20",
        due_date: "2026-08-20",
        vendor_name: "Acme Cloud Solutions Inc.",
        customer_name: "Global Tech Enterprises",
        total_amount: 2450.00,
        tax_amount: 196.00,
        line_items: [
          { item: "Enterprise LLM Extraction License", qty: 1, unit_price: 2000.00 },
          { item: "Priority SLA Support Add-on", qty: 1, unit_price: 450.00 }
        ]
      }
    },
    {
      id: 'Medical Record',
      name: 'Medical Record',
      icon: Stethoscope,
      color: '#10b981',
      description: 'Parses patient demographics, clinical diagnoses, vital stats, and prescribed medications.',
      exampleJSON: {
        patient_name: "Eleanor Vance",
        dob: "1988-04-12",
        gender: "Female",
        doctor_name: "Dr. Aris Thorne, MD",
        visit_date: "2026-07-15",
        primary_diagnosis: "Acute Bronchitis (ICD-10 J20.9)",
        vital_signs: {
          blood_pressure: "120/80 mmHg",
          heart_rate: "72 bpm",
          temperature: "98.6 °F"
        },
        prescriptions: [
          "Amoxicillin 500mg - 1 tablet 3x daily for 7 days"
        ]
      }
    },
    {
      id: 'Purchase Order',
      name: 'Purchase Order',
      icon: ShoppingCart,
      color: '#f59e0b',
      description: 'Extracts procurement order numbers, shipping destinations, supplier terms, and ordered items.',
      exampleJSON: {
        po_number: "PO-77401-X",
        order_date: "2026-07-18",
        buyer_name: "Logistics Division Corp",
        vendor_name: "Industrial Automation Supplies",
        shipping_address: "500 Supply Chain Blvd, Suite 400, Austin, TX",
        total_cost: 14800.50,
        items: [
          { part_number: "ARM-X90", description: "Robotic Servo Actuator", quantity: 5, unit_price: 2960.10 }
        ]
      }
    },
    {
      id: 'Survey Response',
      name: 'Survey Response',
      icon: ClipboardList,
      color: '#8b5cf6',
      description: 'Parses customer satisfaction scores, qualitative text feedback, Net Promoter Score, and takeaways.',
      exampleJSON: {
        respondent_id: "RESP-90421",
        survey_date: "2026-07-21",
        satisfaction_score: 9.5,
        recommend_to_others: true,
        feedback_text: "The automated JSON extraction pipeline processed all our invoices with extreme accuracy.",
        key_takeaways: [
          "Fast processing time",
          "High confidence precision",
          "Clean API output"
        ]
      }
    }
  ];

  const currentSchema = schemaDefinitions.find((s) => s.id === selectedSchema) || schemaDefinitions[0];

  const handleCopyJSON = () => {
    navigator.clipboard.writeText(JSON.stringify(currentSchema.exampleJSON, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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
        maxWidth: '920px',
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
          padding: '1.25rem 1.75rem',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--bg-card)'
        }}>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Supported Document Schemas
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Select a domain to inspect its Pydantic JSON schema structure
            </p>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-primary)',
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body - Tabbed View */}
        <div style={{
          padding: '1.5rem',
          display: 'grid',
          gridTemplateColumns: '260px 1fr',
          gap: '1.25rem',
          overflowY: 'auto',
          minHeight: '400px'
        }}>
          {/* Left Navigation Tabs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {schemaDefinitions.map((schema) => {
              const Icon = schema.icon;
              const isSelected = selectedSchema === schema.id;

              return (
                <button
                  key={schema.id}
                  onClick={() => setSelectedSchema(schema.id)}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    border: `1.5px solid ${isSelected ? schema.color : 'var(--border-color)'}`,
                    background: isSelected ? 'var(--bg-card)' : 'var(--bg-tertiary)',
                    color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                    fontFamily: 'var(--font-heading)',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    textAlign: 'left',
                    transition: 'all 0.2s ease',
                    boxShadow: isSelected ? `0 4px 12px ${schema.color}20` : 'none'
                  }}
                >
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    background: `${schema.color}15`,
                    color: schema.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Icon size={18} />
                  </div>
                  <span>{schema.name}</span>
                </button>
              );
            })}
          </div>

          {/* Right Preview Box */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '0.75rem'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={16} style={{ color: currentSchema.color }} />
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    {currentSchema.name} Schema Example
                  </h3>
                </div>
                <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  {currentSchema.description}
                </p>
              </div>

              <button
                className="btn-secondary"
                onClick={handleCopyJSON}
                style={{ padding: '0.4rem 0.85rem', fontSize: '0.825rem' }}
              >
                {copied ? <Check size={14} style={{ color: '#22c55e' }} /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy JSON'}
              </button>
            </div>

            <pre style={{
              flex: 1,
              background: 'var(--bg-tertiary)',
              padding: '1.25rem',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.85rem',
              overflowX: 'auto',
              border: '1px solid var(--border-color)',
              lineHeight: 1.5
            }}>
              {JSON.stringify(currentSchema.exampleJSON, null, 2)}
            </pre>
          </div>
        </div>

        {/* Modal Footer */}
        <div style={{
          padding: '1rem 1.75rem',
          borderTop: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'flex-end',
          background: 'var(--bg-card)'
        }}>
          <button className="btn-secondary" onClick={onClose}>
            Close Schema Preview
          </button>
        </div>
      </div>
    </div>
  );
}
