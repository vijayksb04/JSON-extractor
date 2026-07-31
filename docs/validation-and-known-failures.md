# Invoice and receipt validation

The extractor returns normalized ISO dates and decimal monetary values. It never fills in a missing tax, subtotal, total, or line price; these values must be visible in the document.

Checks performed after Gemini extraction:

- IDs and text fields are matched against normalized source text.
- Currency strings and formatted amounts are compared as decimal values.
- Each complete line item is checked as `quantity × unit price − discount = line total`.
- The sum of line totals is compared with the subtotal.
- `subtotal + tax + tip − discount = total` is checked with a 0.01 tolerance.

Pydantic validates shape and local field constraints; reconciliation remains a downstream
business-rule check so incomplete or tax-inclusive documents can return a usable extraction with
a warning instead of being discarded. Monetary values may be signed to support credit notes and
refunds; their relationships are validated by reconciliation checks. Currency values are
normalized to three uppercase characters but are not yet checked against a full ISO-4217 registry.

Known failure cases:

- Ambiguous numeric dates such as `03/04/2026` are returned as null rather than guessed.
- OCR can confuse characters (`O/0`, `1/I`) or miss faint/handwritten text.
- Tax-inclusive prices, split payments, returns, credits, and multiple currencies can make reconciliation inapplicable.
- A JPEG has no local OCR evidence; Gemini can extract it visually, but field verification is marked unavailable rather than falsely failed.
