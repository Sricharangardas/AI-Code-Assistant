import asyncio
import unittest
from unittest.mock import patch

from fastapi import HTTPException

# Import main first so the project-root .env is loaded before routes/auth.
from backend.app import main  # noqa: F401
from backend.app.routes import (
    ChatRequest,
    DocGenRequest,
    TestGenRequest,
    chat_endpoint,
    generate_docs,
    generate_tests,
)
from backend.app import auth
from backend.app.auth_routes import _hash_password, _verify_password


class ChatFeatureTests(unittest.TestCase):
    def test_feature_prompts_reach_the_model_with_selected_source(self):
        source = "def add(left, right):\n    return left + right\n"
        prompts = [
            "Explain this code",
            "Find bugs and vulnerabilities",
            "Generate a helper function",
            "Refactor this code",
        ]
        for prompt in prompts:
            with self.subTest(prompt=prompt), patch(
                "backend.app.routes.query_chunks", return_value=[]
            ), patch("backend.app.routes.generate_response", return_value="Useful answer") as generate:
                request = ChatRequest(
                    prompt=prompt,
                    project_id="test-project",
                    context_chunks=[{
                        "content": source,
                        "file_path": "math_utils.py",
                        "start_line": 1,
                        "end_line": 2,
                    }],
                )
                response = asyncio.run(chat_endpoint(request, user={"id": "test"}))
                self.assertEqual(response.answer, "Useful answer")
                self.assertIn(source, generate.call_args.args[1][0]["content"])

    def test_docs_endpoint_returns_markdown_and_source_citations(self):
        source = "def add(left, right):\n    return left + right\n"
        request = DocGenRequest(
            file_path="math_utils.py",
            context_chunks=[{
                "content": source,
                "file_path": "math_utils.py",
                "start_line": 1,
                "end_line": 2,
            }],
        )
        with patch("backend.app.routes.query_chunks", return_value=[]), patch(
            "backend.app.routes.generate_response", return_value="# Math Utils\n\nDocuments `add`."
        ):
            response = asyncio.run(generate_docs(request, user={"id": "test"}))
        self.assertIn("# Math Utils", response.markdown)
        self.assertEqual(response.citations[0]["filePath"], "math_utils.py")


class PasswordHashTests(unittest.TestCase):
    def test_password_hash_is_salted_and_verifiable(self):
        first = _hash_password("correct horse battery staple")
        second = _hash_password("correct horse battery staple")
        self.assertNotEqual(first, second)
        self.assertTrue(_verify_password("correct horse battery staple", first))
        self.assertFalse(_verify_password("wrong password", first))


class GenerateTestsEndpointTests(unittest.TestCase):
    def test_uses_supplied_source_and_returns_test_code(self):
        source = "def add(left: int, right: int) -> int:\n    return left + right\n"
        generated = "def test_add():\n    assert add(1, 2) == 3\n"
        request = TestGenRequest(
            file_path="math_utils.py",
            function_name="add",
            context_chunks=[{
                "content": source,
                "file_path": "math_utils.py",
                "start_line": 1,
                "end_line": 2,
            }],
        )
        with patch("backend.app.routes.query_chunks", return_value=[]) as query, patch(
            "backend.app.routes.generate_response", return_value=generated
        ) as generate:
            response = asyncio.run(generate_tests(request, user={"id": "test"}))

        self.assertEqual(response.test_code, generated.strip())
        query.assert_not_called()
        self.assertEqual(generate.call_args.args[1][0]["content"], source)

    def test_rejects_missing_source_context(self):
        request = TestGenRequest(file_path="unknown.py")
        with patch("backend.app.routes.query_chunks", return_value=[]):
            with self.assertRaises(HTTPException) as raised:
                asyncio.run(generate_tests(request, user={"id": "test"}))
        self.assertEqual(raised.exception.status_code, 422)

    def test_rejects_invalid_or_non_test_model_output(self):
        request = TestGenRequest(
            file_path="math_utils.py",
            context_chunks=[{"content": "def add(a, b): return a + b"}],
        )
        for output in ("def test_bad(:\n pass", "print('not a test')"):
            with self.subTest(output=output), patch(
                "backend.app.routes.generate_response", return_value=output
            ):
                with self.assertRaises(HTTPException) as raised:
                    asyncio.run(generate_tests(request, user={"id": "test"}))
                self.assertEqual(raised.exception.status_code, 502)


class AuthenticationTests(unittest.TestCase):
    def test_missing_token_is_rejected_when_anonymous_mode_is_off(self):
        with patch.object(auth, "ALLOW_ANONYMOUS_AUTH", False):
            with self.assertRaises(HTTPException) as raised:
                auth.get_current_user(None)
        self.assertEqual(raised.exception.status_code, 401)

    def test_invalid_token_is_treated_as_anonymous_when_public_mode_is_on(self):
        from fastapi.security import HTTPAuthorizationCredentials

        credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials="invalid-token")
        with patch.object(auth, "ALLOW_ANONYMOUS_AUTH", True):
            user = auth.get_current_user(credentials)
        self.assertEqual(user["id"], "anonymous")

    def test_missing_token_is_allowed_in_public_mode_even_in_production(self):
        with patch.object(auth, "ALLOW_ANONYMOUS_AUTH", True), patch.object(auth, "APP_ENV", "production"):
            user = auth.get_current_user(None)
        self.assertEqual(user["id"], "anonymous")


if __name__ == "__main__":
    unittest.main()
