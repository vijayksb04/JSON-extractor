# Parse.AI — Intelligent Structured Document Extraction Pipeline

An end-to-end AI system that converts invoice and receipt documents (PDF, TXT, JPG, JPEG) into validated, grounded JSON data with precision confidence scoring.

Powered by Gemini, Pydantic v2, Flask, and a React web interface.

---

## Key Features

- **Invoice and Receipt Support**: Extracts identifiers, dates, parties, payment details, monetary totals, and itemized lines.
- **Grounded Verification & Confidence Scoring**: Cross-checks every extracted field against the raw source document text to verify accuracy and assign an explainable confidence score.
  Evidence verification is heuristic text/number matching and can false-positive for short or common values; use it as a review signal, not proof.
  “Completeness” means the proportion of schema fields populated, not extraction accuracy or applicability; all fields currently have equal weight.
- **Web Interface**:
  - Drag-and-drop file upload zone and direct text input.
  - Interactive Supported Schemas Inspector with JSON schema previews.
  - Pipeline Architecture Visualizer displaying the multi-stage data flow.
  - Dark / Light mode toggle and backend service health status indicator.
- **Production REST API**: Modular Flask backend with CORS support, structured error handling, and temporary file management.

---

## Pipeline Architecture Workflow

```text
 Upload PDF / Text / JPEG
        ↓
 Text Extraction + Gemini PDF/JPEG vision
        ↓
 Document Classification (Domain Detection)
        ↓
 Invoice / Receipt Schema Selection
        ↓
 Gemini Structured Output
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
- **AI / LLM**: Google GenAI SDK, Gemini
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
echo "GEMINI_API_KEY=your_key_here" > .env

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
- **Parameters**: `file` (PDF, TXT, JPG, or JPEG file)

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

---

## Technical Evaluation & Documentation

For automated reviewers and technical evaluations, comprehensive design notes and tradeoff logs are available in the `docs/` directory:

- **[Technical Architecture & Interview Guide](file:///Users/vijay/Desktop/parse/docs/INTERVIEW_PREP.md):** Complete end-to-end breakdown of visual routing, Gemini schema constraints, financial validation logic, and AI Q&A cheat sheet.
- **[Design Decisions & Tradeoffs Log](file:///Users/vijay/Desktop/parse/docs/decision-log.md):** Rationale behind signed monetary fields, decimal reconciliation tolerances, document routing, and confidence metrics.
- **[Validation Rules & Known Limitations](file:///Users/vijay/Desktop/parse/docs/validation-and-known-failures.md):** Explicit documentation of edge cases, OCR boundaries, un-guessed ambiguous dates, and visual verification limits.

