import os
from pathlib import Path

from dotenv import load_dotenv


BASE_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = BASE_DIR.parent / '.env'

if ENV_PATH.exists():
  load_dotenv(ENV_PATH)


GITHUB_CLIENT_ID = os.getenv('GITHUB_CLIENT_ID') or ''
GITHUB_CLIENT_SECRET = os.getenv('GITHUB_CLIENT_SECRET') or ''
SESSION_SECRET = os.getenv('SESSION_SECRET') or 'insecure-dev-secret'
DATABASE_PATH = os.getenv('DATABASE_PATH') or str(BASE_DIR.parent / 'data' / 'app.db')
FRONTEND_ORIGIN = os.getenv('FRONTEND_ORIGIN') or 'http://localhost:5173'

PORT = int(os.getenv('PORT') or 3001)

