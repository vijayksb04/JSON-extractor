import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))

from app import create_app


class UploadApiTests(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.client = self.app.test_client()

    def test_health_endpoint(self):
        response = self.client.get("/health")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json.get("success"))

    def test_upload_no_file(self):
        response = self.client.post("/upload")
        self.assertEqual(response.status_code, 400)
        self.assertFalse(response.json.get("success"))

    def test_upload_invalid_extension(self):
        data = {"file": (Path(__file__).parent / "test_validation.py", "invalid.exe")}
        response = self.client.post("/upload", data=data, content_type="multipart/form-data")
        self.assertEqual(response.status_code, 400)
        self.assertIn("Only PDF, TXT, JPG, and JPEG", response.json.get("message", ""))


if __name__ == "__main__":
    unittest.main()
