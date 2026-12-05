from firebase_admin import credentials, initialize_app, auth
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)


def initialize_firebase():
    import firebase_admin
    if firebase_admin._apps:
        return
    cred = credentials.Certificate({
        "type": "service_account",
        "project_id": settings.FIREBASE_PROJECT_ID,
        "private_key": settings.FIREBASE_PRIVATE_KEY.replace("\\n", "\n"),
        "client_email": settings.FIREBASE_CLIENT_EMAIL,
        "token_uri": "https://oauth2.googleapis.com/token",
    })
    initialize_app(cred)
    logger.info("Firebase Admin SDK initialized")


def verify_firebase_token(id_token: str):
    return auth.verify_id_token(id_token)