# Extraction design decisions

This log records intentional scope and trade-off decisions for the invoice/receipt challenge.

## Signed monetary amounts

Signed monetary fields are supported because invoices and receipts can represent credit notes,
refunds, and reversals. `parse_money` accepts a leading minus sign and accounting parentheses.
`quantity` and receipt `change_amount` remain non-negative. Financial relationships are checked by
the downstream validator rather than rejected by Pydantic because legitimate document conventions
can be incomplete or tax-inclusive.

## Financial reconciliation

`DocumentValidator` checks line totals, subtotal, and document total with a 0.01 tolerance. A
failed check produces a validation warning and reduces confidence; it does not discard an otherwise
usable extraction.

## Document routing and formats

Only invoice and receipt types are active. Supported uploads are PDF, TXT, JPG, and JPEG. PDFs
with adequate extracted text use text-only Gemini input; sparse/scanned PDFs and JPEGs use Gemini
vision for both classification and extraction.

## Gemini normalization and money parsing

Prompts require canonical decimal output with no currency symbol or thousands separator. The parser
also accepts common US, European, Indian, and parenthesized-accounting formats as a defensive
fallback.

## Receipt payment detail

The receipt schema intentionally retains visible payment and POS details: authorization/reference
codes, card metadata, wallet or UPI ID, cashier, terminal ID, register number, and transaction time.

## Confidence interpretation

The score combines populated schema fields, source evidence where locally available, and financial
sanity checks. Field completeness is uniform-weighted: an optional null field reduces it just as a
core field does. This is a deliberate time-bound simplification, so it must not be interpreted as
field importance or extraction accuracy. Core-field weighting is deferred.

## Evidence and currency limits

Evidence verification is heuristic text/number matching and can false-positive for short/common
values or lack local OCR text for visual uploads. Currency is normalized to a three-letter uppercase
token but is not yet validated against a full ISO-4217 registry.
