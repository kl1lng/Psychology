"""List routes answer with and without the trailing slash (no redirect to the internal host)."""
import unittest

from fastapi.testclient import TestClient

from app.main import app


class TrailingSlashTests(unittest.TestCase):
    def test_list_route_without_slash_is_served_directly(self):
        client = TestClient(app)
        for path in ("/api/v1/assessments/?lang=ru", "/api/v1/assessments?lang=ru"):
            response = client.get(path, follow_redirects=False)
            self.assertEqual(response.status_code, 200, path)
            self.assertTrue(any(t["id"] == "phillips_school" for t in response.json()))


if __name__ == "__main__":
    unittest.main()
