import base64
import hashlib
from typing import Optional

from cryptography.fernet import Fernet, InvalidToken

from .config import SESSION_SECRET


def _get_fernet() -> Fernet:
  # Derive a stable 32-byte key from SESSION_SECRET
  digest = hashlib.sha256(SESSION_SECRET.encode('utf-8')).digest()
  key = base64.urlsafe_b64encode(digest)
  return Fernet(key)


def encrypt_token(token: Optional[str]) -> Optional[str]:
  if not token:
    return None
  f = _get_fernet()
  return f.encrypt(token.encode('utf-8')).decode('utf-8')


def decrypt_token(ciphertext: Optional[str]) -> Optional[str]:
  if not ciphertext:
    return None
  f = _get_fernet()
  try:
    return f.decrypt(ciphertext.encode('utf-8')).decode('utf-8')
  except (InvalidToken, ValueError):
    raise ValueError('Invalid encrypted token')

