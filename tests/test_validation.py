import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))

from services.confidence import ConfidenceScorer
from services.validator import DocumentValidator
from schemas.base import parse_money
from schemas.invoice import Invoice
from schemas.receipt import Receipt
from utils.document_loader import DocumentLoader


class FinancialValidationTests(unittest.TestCase):
    def test_invoice_reconciles_and_currency_is_evidence_matched(self):
        document = (Path(__file__).parent / "fixtures/invoices/standard_invoice.txt").read_text()
        data = {
            "invoice_number": "INV-1042", "issue_date": "2026-07-20",
            "line_items": [
                {"description": "Printer Paper", "quantity": "10", "unit_price": "4.50", "line_total": "45.00"},
                {"description": "Ink Cartridge", "quantity": "2", "unit_price": "30.00", "line_total": "60.00"},
            ],
            "subtotal": "105.00", "tax_amount": "8.40", "total_amount": "113.40",
        }
        result = DocumentValidator(document, data).validate()
        self.assertEqual(result["validation"]["status"], "pass")
        self.assertTrue(all(check["status"] == "pass" for check in result["validation"]["checks"]))
        self.assertGreater(ConfidenceScorer(result).calculate()["confidence"], 80)

    def test_bad_total_is_reported(self):
        result = DocumentValidator("Total: $120.00", {"subtotal": "100", "tax_amount": "10", "total_amount": "120"}).validate()
        self.assertEqual(result["validation"]["checks"][0]["status"], "fail")

    def test_visual_routing_avoids_duplicate_text_native_pdf_processing(self):
        self.assertFalse(DocumentLoader.should_send_to_gemini("invoice.pdf", "x" * 200))
        self.assertTrue(DocumentLoader.should_send_to_gemini("scanned.pdf", ""))
        self.assertTrue(DocumentLoader.should_send_to_gemini("receipt.jpeg", ""))

    def test_money_parser_handles_locale_and_accounting_formats(self):
        self.assertEqual(parse_money("€1.234,56"), parse_money("1234.56"))
        self.assertEqual(parse_money("₹1,23,456.78"), parse_money("123456.78"))
        self.assertEqual(parse_money("$(1,000.00)"), parse_money("-1000.00"))
        self.assertEqual(parse_money("$1.000"), parse_money("1.000"))
        self.assertEqual(parse_money("10.500"), parse_money("10.500"))
        self.assertEqual(parse_money("3.499"), parse_money("3.499"))

    def test_classifier_token_extraction(self):
        from services.classifier import DocumentClassifier
        classifier = DocumentClassifier()
        self.assertEqual(classifier._clean_prediction("The document is a receipt."), "receipt")
        self.assertEqual(classifier._clean_prediction("Category: invoice"), "invoice")
        self.assertEqual(classifier._clean_prediction("INVOICE"), "invoice")

    def test_signed_json_money_value_is_verified_against_source(self):
        result = DocumentValidator("Credit adjustment: -125.50", {"total_amount": "-125.50"}).validate()
        self.assertTrue(result["fields"]["total_amount"]["verified"])

    def test_schema_locks_type_and_preserves_credit_amounts(self):
        with self.assertRaises(ValueError):
            Invoice(document_type="receipt")
        self.assertEqual(Invoice(total_amount="(50.00)").total_amount, parse_money("-50.00"))
        self.assertEqual(Invoice(total_amount="12.50").model_dump(mode="json")["total_amount"], "12.50")

    def test_receipt_retains_payment_and_time_details(self):
        receipt = Receipt.model_validate({
            "transaction_time": "14:30",
            "payment": {"card_last_four": "4242", "authorization_code": "A1B2C3", "terminal_id": "T-9"},
        })
        self.assertEqual(receipt.model_dump(mode="json")["transaction_time"], "14:30:00")
        self.assertEqual(receipt.payment.card_last_four, "4242")
        with self.assertRaises(ValueError):
            Receipt(change_amount="-1.00")


if __name__ == "__main__":
    unittest.main()
