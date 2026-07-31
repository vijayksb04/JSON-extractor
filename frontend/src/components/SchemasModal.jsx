// Purpose: Renders modal displaying supported document types, schema field definitions, and validation rules.
import React, { useState } from 'react';
import { 
  X, 
  Receipt, 
  CheckCircle2,
  Copy,
  Check
} from 'lucide-react';

export function SchemasModal({ isOpen, onClose, initialType = 'Invoice' }) {
  const [selectedSchema, setSelectedSchema] = useState(initialType);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const schemaDefinitions = [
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
      id: 'Receipt',
      name: 'Receipt',
      icon: Receipt,
      color: '#0f766e',
      description: 'Extracts point-of-sale details, merchant metadata, payment information, taxes, and purchased line items.',
      exampleJSON: {
        receipt_number: 'INV-2024-0715',
        transaction_date: '2024-07-15',
        transaction_time: '14:30:15',
        merchant_name: 'ACME Widget Corporation',
        merchant_address: '123 Industrial Way, Springfield, IL 62704, USA',
        merchant_tax_id: '12-3456789',
        currency: 'USD',
        line_items: [
          { description: 'Widget Model X1 - Heavy D.', quantity: 100, unit_price: 150.00, line_total: 15000.00 }
        ],
        subtotal: 27975.00,
        tax_amount: 2238.00,
        total_amount: 30213.00,
        payment: { method: 'Wire Transfer', reference_number: 'FNBKUS33' }
      }
    }
  ];

  const supportedSchemaDefinitions = schemaDefinitions;
  const currentSchema = supportedSchemaDefinitions.find((s) => s.id === selectedSchema) || supportedSchemaDefinitions[0];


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
            {supportedSchemaDefinitions.map((schema) => {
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
