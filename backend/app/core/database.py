import firebase_admin
from firebase_admin import firestore
from app.core.firebase import initialize_firebase
from app.core.logging import logger

initialize_firebase()
db = firestore.client()

__all__ = ["db"]