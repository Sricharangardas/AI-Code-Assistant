import urllib.request
import json
import sys

def test_generate_docs(url_base):
    url = f"{url_base}/api/v1/generate-docs"
    payload = {
        "file_path": "utils/encryptor.py",
        "project_id": "QBERT_MajorProject",
        "context_chunks": [
            {
                "content": (
                    "import base64\n"
                    "from cryptography.fernet import Fernet\n\n"
                    "class Encryptor:\n"
                    "    '''Utility class for encrypting and decrypting sensitive payloads.'''\n"
                    "    def __init__(self, key: bytes):\n"
                    "        self.fernet = Fernet(key)\n\n"
                    "    def encrypt(self, message: str) -> str:\n"
                    "        '''Encrypt plaintext message to base64 token string.'''\n"
                    "        return self.fernet.encrypt(message.encode()).decode()\n\n"
                    "    def decrypt(self, token: str) -> str:\n"
                    "        '''Decrypt base64 token string back to plaintext.'''\n"
                    "        return self.fernet.decrypt(token.encode()).decode()\n"
                ),
                "file_path": "utils/encryptor.py",
                "start_line": 1,
                "end_line": 14,
            }
        ],
    }

    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    print(f"[*] Sending request to {url}...")
    with urllib.request.urlopen(req, timeout=30) as resp:
        status = resp.status
        body = json.loads(resp.read().decode("utf-8"))
        print(f"[+] Status: {status}")
        assert status == 200, f"Expected 200 but got {status}"
        assert "markdown" in body, "Response missing 'markdown' field"
        assert "citations" in body, "Response missing 'citations' field"
        assert len(body["markdown"]) > 50, "Markdown content suspiciously short"
        print(f"[+] Citations count: {len(body['citations'])}")
        print("[+] First 400 characters of generated Markdown documentation:")
        print("------------------------------------------------------------")
        print(body["markdown"][:400])
        print("------------------------------------------------------------")
        print(f"[+] Test against {url_base} PASSED!\n")

if __name__ == "__main__":
    print("=== Testing FastAPI Backend Directly ===")
    test_generate_docs("http://127.0.0.1:8000")

    print("=== Testing Next.js Frontend Proxy ===")
    test_generate_docs("http://127.0.0.1:3000")

    print("=== ALL END-TO-END TESTS PASSED SUCCESSFULLY! ===")
