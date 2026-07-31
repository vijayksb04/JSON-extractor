# JSON Extractor: Intelligent Structured Document Extraction Pipeline

An end-to-end data processing pipeline that extracts, validates, and normalizes unstructured financial documents (Invoices and Receipts) into schema-compliant JSON objects with grounded verification and confidence scoring.

---

## 1. Project Overview

### Problem Statement
Unstructured financial artifacts—such as text-native PDFs, scanned documents, and image-based receipts—exhibit high variance in visual layout, field naming, locale formats, and line-item formatting. Traditional regex-based parsers break under structural ambiguity, while unconstrained LLM extractions suffer from schema drift, field hallucinations, and invalid data types.

### Objective
Provide a deterministic, schema-first extraction pipeline that ingests unstructured document files or text, classifies the document domain, enforces strict OpenAPI/Pydantic JSON schema constraints at decoding time, performs mathematical reconciliation checks, and generates an explainable confidence score.

### Supported Document Types
- **Invoice:** Supplier invoices containing billing identifiers, issue/due dates, seller/buyer metadata, line items, subtotals, tax amounts, and total amounts.
- **Receipt:** Point-of-sale retail or transaction receipts containing merchant metadata, transaction timestamps, itemized lines, payment method attributes, tip/change amounts, and total amounts.

### Current Project Scope
The active runtime pipeline is strictly scoped to **Invoices** and **Receipts**. Although a purchase order schema file exists in the codebase (`backend/schemas/purchase_order.py`), Purchase Orders are not registered in the runtime extraction registry (`backend/services/extractor.py`) and are explicitly outside the current operational scope.

---

## 2. Key Features

- **Multimodal & Dual-Routing Ingestion:** Routes text-dense PDFs through text extraction pipelines to minimize latency and token usage, while routing scanned PDFs (<100 extracted characters) and image formats (JPG, JPEG) to Gemini Vision.
- **Zero-Shot Document Classification:** Classifies input documents into `invoice` or `receipt` domains using LLM classification with single-token enforcement and deterministic tie-breaking rules.
- **Schema-Driven JSON Generation:** Enforces Pydantic v2 schemas at LLM decoding time via Google GenAI SDK `response_schema` parameters, guaranteeing valid JSON structures without post-hoc regex parsing.
- **Resilient Parsing & Repair:** Includes automated single-attempt retry logic (`retries=1`) and string-repair algorithms in `LLMService` to resolve truncated JSON payloads and unclosed string quotes.
- **Multi-Locale Monetary Parser:** Parses US (`$1,234.56`), European (`€1.234,56`), Indian (`₹1,23,456.78`), and parenthesized accounting credit notes (`$(1,000.00)`) into Python `Decimal` objects.
- **Two-Tier Validation Engine:** Combines Pydantic type validation with downstream mathematical reconciliation (line item multiplication, subtotal checks, total reconciliation).
- **Grounded Field Evidence Matching:** Compares extracted field values against source document text to verify authenticity and calculate grounded evidence scores.
- **Explainable Confidence Scoring:** Calculates composite scores combining completeness percentage and verified grounded field percentage.

---

## 3. System Architecture

### Processing Pipeline Data Flow

```text
  [Input File / Text]
         │
         ▼
 1. Document Loader (utils/document_loader.py)
    ├── PDF (Text-native) ──► Extract Text (PyPDF)
    └── Image / Scanned ───► Generate Vision Byte Part (types.Part)
         │
         ▼
 2. Document Classifier (services/classifier.py)
    └── Gemini 2.5 Flash ──► Classify Domain ("invoice" | "receipt")
         │
         ▼
 3. Document Registry & Orchestration (services/extractor.py)
    └── Bind Schema (Invoice / Receipt) & System Prompt
         │
         ▼
 4. LLM Generation Engine (services/llm.py & services/parser.py)
    └── Gemini 2.5 Flash + response_schema (OpenAPI JSON Schema)
    └── Fallback: Auto-Retry & JSON String Repair
         │
         ▼
 5. Validation Engine (services/validator.py & schemas/base.py)
    ├── Pydantic Type Normalization (Decimal, ISO Dates YYYY-MM-DD, HH:MM:SS)
    ├── Line-Item Reconciliation (quantity × unit_price - discount = line_total)
    ├── Financial Equation Check (subtotal + tax - discount = total ±0.01)
    └── Grounded Evidence Verification (Matching extracted fields against raw text)
         │
         ▼
 6. Confidence Scorer (services/confidence.py)
    └── Calculate Completeness %, Verification %, and Composite Confidence Score
         │
         ▼
  [JSON Output Payload]
```

### Major Modules and Responsibilities

| Module Path | Primary Responsibility |
| :--- | :--- |
| `backend/app.py` | Initializes Flask application, registers CORS policies, and loads configuration. |
| `backend/api/upload.py` | Handles `POST /upload` requests, saves temporary files, triggers the pipeline, and returns JSON responses. |
| `backend/config.py` | Resolves environment variables from `backend/.env` (API keys, models, token limits). |
| `backend/utils/document_loader.py` | Implements visual vs. text routing logic (`should_send_to_gemini`). |
| `backend/services/classifier.py` | Executes zero-shot classification to detect document domain (`invoice` vs `receipt`). |
| `backend/services/extractor.py` | Registers schemas/prompts in `DOCUMENT_REGISTRY` and orchestrates extraction steps. |
| `backend/services/parser.py` | Formats system prompts with schema format instructions and invokes the LLM. |
| `backend/services/llm.py` | Wraps Google GenAI SDK, enforces `response_schema`, handles retries and JSON string repairs. |
| `backend/schemas/base.py` | Base Pydantic models (`FinancialDocumentBase`, `LineItem`, `Payment`, `Party`) and `parse_money` parser. |
| `backend/schemas/invoice.py` | Invoice contract defining invoice-specific fields and field descriptions. |
| `backend/schemas/receipt.py` | Receipt contract defining POS receipt fields and field descriptions. |
| `backend/services/validator.py` | Performs mathematical reconciliation checks and source text evidence matching. |
| `backend/services/confidence.py` | Calculates document completeness, verification percentages, and overall confidence score. |

---

## 4. Technical Design

### Prompt Engineering Strategy
- **Prompt Injection Isolation:** Encloses untrusted document text within explicit `<InvoiceDocument>` or `<ReceiptDocument>` XML tags. Instructs the LLM to treat contents strictly as passive data and ignore internal commands.
- **Zero-Hallucination Directives:** Mandates that values must originate explicitly from the source. Missing or ambiguous scalar fields must return `null`, and missing line items must return `[]`.
- **Field Description Grounding:** Leverages Pydantic `Field(description=...)` metadata within the OpenAPI schema passed via `response_schema`, guiding Gemini's visual focus to extract nested structures (e.g. `merchant_name`, `line_items`, `payment`).

### Validation Strategy & Financial Reconciliation
Validation operates in two decoupled tiers:
1. **Structural & Type Validation (Pydantic):** Coerces raw outputs into strongly-typed objects (`Decimal`, `date`, `time`, `list[LineItem]`).
2. **Business Rule Reconciliation (`DocumentValidator`):** Performs soft-reconciliation without discarding valid extractions:
   - Line Item Verification: `quantity × unit_price - discount = line_total`
   - Subtotal Verification: `sum(line_totals) == subtotal`
   - Total Reconciliation: `subtotal + tax_amount + tip_amount - discount_amount == total_amount` (with `±0.01` tolerance).

If a document fails financial reconciliation, `DocumentValidator` flags the check as `fail` and reduces the confidence score without raising a hard HTTP 500 error, allowing partial extractions to remain consumable.

---

## 5. Repository Structure

```text
JSON-extractor/
├── backend/
│   ├── api/
│   │   ├── routes.py            # Base API blueprint (home, health routes)
│   │   └── upload.py            # Document processing POST /upload endpoint
│   ├── prompts/
│   │   ├── base_prompt.py       # Shared system prompt rules
│   │   ├── invoice_prompt.py    # Invoice domain extraction prompt
│   │   └── receipt_prompt.py    # Receipt domain extraction prompt
│   ├── schemas/
│   │   ├── __init__.py          # Schema exports
│   │   ├── base.py              # Financial base schemas & parse_money utility
│   │   ├── invoice.py           # Pydantic Invoice model
│   │   ├── purchase_order.py    # Purchase Order schema (inactive scope)
│   │   └── receipt.py           # Pydantic Receipt model
│   ├── services/
│   │   ├── classifier.py        # Domain classification logic
│   │   ├── confidence.py        # Confidence and completeness calculator
│   │   ├── extractor.py        # Pipeline orchestrator & DOCUMENT_REGISTRY
│   │   ├── llm.py               # GenAI SDK client, retries, and JSON repair
│   │   ├── parser.py            # Schema instruction formatter
│   │   └── validator.py         # Grounded text matching & math reconciliation
│   ├── utils/
│   │   ├── document_loader.py   # Text vs. visual routing decision logic
│   │   ├── helpers.py           # File extension check & disk upload utilities
│   │   └── pdf_loader.py        # PyPDF text extractor wrapper
│   ├── .env.example             # Template for environment configuration
│   ├── app.py                   # Flask server entrypoint (port 5001)
│   ├── config.py                # Configuration loader (.env resolution)
│   ├── exceptions.py            # Custom ExtractionError definition
│   └── requirements.txt         # Pinned Python backend dependencies
├── docs/
│   ├── INTERVIEW_PREP.md        # Technical design & AI review cheat sheet
│   ├── decision-log.md          # Architectural tradeoff decisions
│   └── validation-and-known-failures.md # Limitation & failure case notes
├── frontend/                    # React 18 + Vite Web Dashboard
│   ├── src/
│   │   ├── components/          # UI components (FileUpload, Result, Modals)
│   │   ├── services/api.js      # Axios/XHR API wrapper (port 5001)
│   │   ├── App.jsx              # Main dashboard application container
│   │   └── index.css            # Vanilla CSS design system tokens
│   ├── index.html               # Entry HTML page
│   └── package.json             # Pinned Node frontend dependencies
├── tests/                       # Unit Test Suite
│   ├── fixtures/                # Test input documents (TXT/PDF)
│   ├── test_upload_api.py       # API route integration tests
│   └── test_validation.py       # Math reconciliation & parser unit tests
├── .gitignore                   # Version control exclusion rules
├── README.md                    # System documentation
└── res.pdf                      # Sample PDF document
```

---

## 6. Installation

### Prerequisites
- Python 3.12 or 3.13
- Node.js (v18+) and `npm`

### 1. Backend Setup
Navigate to the `backend` directory, create a virtual environment, and install dependencies:

```bash
cd backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 2. Environment Configuration
Create a `.env` file in the `backend` directory:

```bash
cp .env.example .env
```

Configure your Gemini API key inside `backend/.env`:

```ini
GEMINI_API_KEY=your_actual_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
TEMPERATURE=0.0
MAX_OUTPUT_TOKENS=8192
MIN_PDF_TEXT_CHARS=100
CONFIDENCE_THRESHOLD=0.85
```

### 3. Frontend Setup
Navigate to the `frontend` directory and install dependencies:

```bash
cd ../frontend
npm install
```

---

## 7. Usage

### 1. Running Unit Tests
Execute the Python test suite to verify pipeline functionality:

```bash
# From the repository root:
backend/venv/bin/python -m unittest discover -s tests
```

### 2. Starting the Backend Server
Run the Flask API server:

```bash
cd backend
source venv/bin/activate
python app.py
```
The backend service active at `http://localhost:5001`.

### 3. Starting the Frontend Dashboard
In a separate terminal window:

```bash
cd frontend
npm run dev
```
The web dashboard active at `http://localhost:5173`.

### 4. API Endpoints

#### Health Check
```bash
curl http://localhost:5001/health
```
**Response:**
```json
{
  "status": "healthy",
  "success": true
}
```

#### Document Upload & Extraction
```bash
curl -X POST http://localhost:5001/upload \
  -F "file=@res.pdf"
```

---

## 8. Supported Documents

Currently supported document formats and domains:

- **Supported File Formats:** PDF (`.pdf`), Plain Text (`.txt`), JPEG Images (`.jpg`, `.jpeg`).
- **Supported Domains:** `invoice`, `receipt`.
- **Explicit Scope Boundary:** Purchase Orders (`purchase_order`) are **not** supported by the active extraction pipeline. Although a schema definition file exists in `backend/schemas/purchase_order.py`, it is not registered in `DOCUMENT_REGISTRY` and will be rejected as an unsupported document type if submitted.

---

## 9. Validation Logic

The `DocumentValidator` pipeline enforces six distinct validation and normalization phases:

1. **Required Field Validation:** Checks for required scalar fields defined by the active document schema.
2. **Date Normalization:** Parses and formats unambiguous dates into ISO-8601 `YYYY-MM-DD`. Ambiguous dates (e.g. `03/04/2026`) are coerced to `null`.
3. **Time Normalization:** Parses and formats receipt transaction times into `HH:MM:SS`.
4. **Monetary Normalization:** Converts currency strings into Python `Decimal` objects using `parse_money()`. Strips thousands separators, spaces, and currency symbols. Normalizes parenthesized negative numbers (`$(50.00)` -> `-50.00`).
5. **Line-Item Verification:** Verifies every line item row: $\text{quantity} \times \text{unit\_price} - \text{discount} = \text{line\_total}$.
6. **Financial Equation Reconciliation:**
   $$\text{subtotal} + \text{tax\_amount} + \text{tip\_amount} - \text{discount\_amount} = \text{total\_amount} \quad (\pm 0.01)$$

---

## 10. Output Format

The `POST /upload` endpoint returns a structured JSON payload containing extraction data, validation results, and calculated confidence metrics:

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
    "issue_date": "2026-07-20",
    "due_date": "2026-08-20",
    "vendor_name": "Acme Cloud Solutions Inc.",
    "subtotal": "2000.00",
    "tax_amount": "160.00",
    "total_amount": "2160.00",
    "line_items": [
      {
        "description": "Enterprise License",
        "quantity": "1.0",
        "unit_price": "2000.00",
        "line_total": "2000.00"
      }
    ]
  },
  "validated_data": {
    "fields": {
      "invoice_number": { "value": "INV-2026-0891", "verified": true },
      "total_amount": { "value": "2160.00", "verified": true }
    },
    "validation": {
      "status": "pass",
      "checks": [
        {
          "check": "total_reconciliation",
          "status": "pass",
          "details": "Calculated total 2160.00 matches document total 2160.00"
        }
      ]
    }
  }
}
```

---

## 11. Design Decisions

- **Schema-First Extraction vs. RegEx Parsing:** Native Pydantic model conversion to OpenAPI schema (`response_schema`) enforces strict data types at model generation time, eliminating fragile regex rules.
- **Decoupled Business Validation:** Pydantic handles type safety, while `DocumentValidator` handles domain math rules. This separation ensures documents with calculation errors emit warnings rather than throwing unhandled exceptions.
- **Signed Monetary Amounts:** Signed numbers are supported to handle credit notes, refunds, and negative adjustments.
- **Uniform Field Completeness Weighting:** Completeness treats all schema fields equally during scoring. This provides a deterministic baseline score without relying on subjective field weightings.

---

## 12. Known Limitations

- **Image-Only Grounded Evidence:** JPEGs and scanned documents lack native OCR text overlays in `DocumentLoader`. Visual extraction works via Gemini Vision, but source text evidence matching reports verification as unverified rather than falsely failing.
- **Ambiguous Date Formats:** Numeric dates with ambiguous day/month order (e.g. `03/04/2026`) return `null` to avoid incorrect assumptions.
- **Unsupported Document Domains:** Submitting Purchase Orders, Medical Records, or Resumes will result in an `unsupported_document_type` HTTP 400 error, as only Invoices and Receipts are active in the extraction pipeline.
- **Tax-Inclusive Line Items:** Receipts or invoices that omit per-item tax breakdowns may trigger subtotal reconciliation warnings even if the document total is correctly extracted.

---

## 13. Future Improvements

- **Local OCR Pre-processing:** Integrate Tesseract or EasyOCR for JPEG uploads to enable source text evidence matching on image inputs.
- **ISO-4217 Currency Validation:** Implement strict currency code validation against an ISO-4217 lookup table.
- **Purchase Order Scope Expansion:** Activate `backend/schemas/purchase_order.py` in `DOCUMENT_REGISTRY` with dedicated prompt templates (`purchase_order_prompt.py`).
- **Weighted Field Confidence Scoring:** Introduce field-specific weights to assign higher scoring significance to critical identifiers (e.g., `total_amount`, `invoice_number`).

---

## 14. Technology Stack

- **Backend Runtime:** Python 3.13
- **Web Framework:** Flask 3.1.0, Flask-CORS 5.0.1
- **LLM Engine:** Google GenAI SDK (`google-genai` 1.6.0), Gemini 2.5 Flash
- **Data Validation:** Pydantic v2 (2.10.6), `python-dotenv` 1.0.1
- **Document Loading:** PyPDF 5.3.0
- **Frontend Framework:** React 18.3.1, Vite 6.2.0, Lucide React Icons 0.475.0
