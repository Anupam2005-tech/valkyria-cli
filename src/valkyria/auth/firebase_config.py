"""Public Firebase project identifiers and the hosted authentication URL."""

import os
from urllib.parse import urlsplit

from dotenv import load_dotenv

load_dotenv()

# Firebase project ID is public and required by direct Firestore requests.

FIREBASE_CONFIG = {
    "projectId": "valkyria-56197",
}

FIRESTORE_DATABASE_ID = os.environ.get("VALKYRIA_FIRESTORE_DATABASE", "(default)")

# Hosted web login page URL (override with a full URL for local testing).
_default_auth_url = "https://valkyria-cli.vercel.app/login"
_configured_auth_url = os.environ.get("VALKYRIA_AUTH_URL", "")
_configured_parts = urlsplit(_configured_auth_url)
AUTH_WEB_URL = (
    _configured_auth_url
    if _configured_parts.scheme in {"http", "https"} and _configured_parts.netloc
    else _default_auth_url
)
_auth_web_parts = urlsplit(AUTH_WEB_URL)
AUTH_API_BASE = f"{_auth_web_parts.scheme}://{_auth_web_parts.netloc}/api/auth"

# Local OAuth callback server
OAUTH_CALLBACK_HOST = "127.0.0.1"
OAUTH_CALLBACK_PORT = 8085
OAUTH_CALLBACK_PATH = "/callback"

