from functools import lru_cache
from fastapi import Header, HTTPException


@lru_cache
def _firebase_app():
    try:
        import firebase_admin
        from firebase_admin import credentials
        from app.core.config import get_settings
        try:
            return firebase_admin.get_app()
        except ValueError:
            settings = get_settings()
            cred = credentials.Certificate(settings.google_application_credentials) if settings.google_application_credentials else credentials.ApplicationDefault()
            options = {"projectId": settings.firebase_project_id} if settings.firebase_project_id else None
            return firebase_admin.initialize_app(cred, options=options)
    except Exception:
        return None


async def require_student(authorization: str | None = Header(default=None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="A valid student sign-in is required.")
    token = authorization.removeprefix("Bearer ").strip()
    app = _firebase_app()
    if not app:
        raise HTTPException(status_code=503, detail="Authentication service is not configured.")
    try:
        from firebase_admin import auth
        decoded = auth.verify_id_token(token, app=app, check_revoked=True)
        role = decoded.get("role")
        if role is None:
            from firebase_admin import firestore
            student = firestore.client(app=app).collection("users").document(decoded["uid"]).get()
            role = (student.to_dict() or {}).get("role") if student.exists else None
        if role != "student":
            raise ValueError("not a student")
        return {"uid": decoded["uid"], "email": decoded.get("email", "")}
    except Exception as exc:
        raise HTTPException(status_code=401, detail="The student session is invalid or expired.") from exc
