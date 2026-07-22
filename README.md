# Parse.AI — Intelligent Structured Document Extraction Pipeline

An end-to-end AI system that converts unstructured documents (PDF, DOC, DOCX, TXT) and raw text into validated, grounded JSON data with precision confidence scoring.

Powered by DeepSeek-V3 / Gemini, LangChain, Pydantic v2, Flask, and a React web interface.

---

## Key Features

- **Multi-Domain Document Support**: Automated extraction for:
  - **Resumes & CVs**: Candidate profile, contact info, work history, education, skills, projects.
  - **Invoices**: Invoice numbers, dates, vendor/customer metadata, monetary subtotals, tax, itemized lines.
  - **Medical Records**: Patient demographics, clinical diagnoses, vital signs, prescriptions.
  - **Purchase Orders**: PO numbers, buyer/vendor details, shipping addresses, line item costs.
  - **Survey Responses**: Respondent ID, satisfaction score, qualitative feedback, key takeaways.
- **Grounded Verification & Confidence Scoring**: Cross-checks every extracted field against the raw source document text to verify accuracy and assign an explainable confidence score.
- **Web Interface**:
  - Drag-and-drop file upload zone and direct text input.
  - Interactive Supported Schemas Inspector with JSON schema previews.
  - Pipeline Architecture Visualizer displaying the multi-stage data flow.
  - Dark / Light mode toggle and backend service health status indicator.
- **Production REST API**: Modular Flask backend with CORS support, structured error handling, and temporary file management.

---

## Pipeline Architecture Workflow

```text
 Upload PDF / Text
        ↓
 Text Extraction (PyPDF / Raw Loader)
        ↓
 Document Classification (Domain Detection)
        ↓
 Dynamic Schema Selection (Pydantic & Prompt Binding)
        ↓
 DeepSeek / Gemini (LLM Extraction Engine)
        ↓
 Pydantic Validation (Type & Field Verification)
        ↓
 Confidence Score (Grounded Field Scoring)
        ↓
 Structured JSON Output
```

---

## Tech Stack

### Backend
- **Core**: Python 3.13, Flask, Flask-CORS
- **AI / LLM Orchestration**: LangChain, Hugging Face / DeepSeek-V3 / Gemini
- **Validation**: Pydantic v2
- **Document ETL**: PyPDF loader

### Frontend
- **Framework**: React 18, Vite
- **UI Components**: Lucide React Icons
- **Design System**: Vanilla CSS with custom tokens and responsive theme support

---

## Quick Start Guide

### 1. Prerequisites
- Python 3.12 or 3.13
- Node.js (v18+) & `npm`

---

### 2. Backend Setup & Launch

```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Create .env file and configure API credentials
echo "HUGGINGFACEHUB_API_TOKEN=your_token_here" > .env

# Run Flask development server (port 5001)
python3 app.py
```

Server active at: `http://localhost:5001`

---

### 3. Frontend Setup & Launch

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite development server (port 5173)
npx vite --port 5173
```

Application available at: `http://localhost:5173`

---

## API Reference

### 1. Extract Document Data
- **Endpoint**: `POST /upload`
- **Content-Type**: `multipart/form-data`
- **Parameters**: `file` (PDF, DOC, DOCX, TXT file)

#### Sample `curl` Request:
```bash
curl -X POST http://localhost:5001/upload \
  -F "file=@/path/to/your/document.pdf"
```

#### Sample JSON Response:
```json
{
  "success": true,
  "document_type": "invoice",
  "confidence": {
    "confidence": 95.0,
    "completeness": 100.0,
    "verification": 90.0,
    "total_fields": 10,
    "filled_fields": 10,
    "verified_fields": 9
  },
  "data": {
    "invoice_number": "INV-2026-0891",
    "invoice_date": "2026-07-20",
    "vendor_name": "Acme Cloud Solutions Inc.",
    "total_amount": 2450.00,
    "line_items": [
      { "item": "Enterprise License", "qty": 1, "unit_price": 2000.00 }
    ]
  },
  "validated_data": {
    "invoice_number": { "value": "INV-2026-0891", "verified": true },
    "total_amount": { "value": 2450.00, "verified": true }
  }
}
```

### 2. Health Check
- **Endpoint**: `GET /health`
- **Response**: `{"status": "healthy", "success": true}`
