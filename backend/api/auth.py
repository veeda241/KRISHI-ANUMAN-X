from fastapi import APIRouter

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login")
def login(payload: dict):
    return {
        "success": True,
        "token": "demo-farmer-token",
        "user": {"name": payload.get("name", "Farmer"), "role": "farmer"},
    }


@router.post("/signup")
def signup(payload: dict):
    return {"success": True, "user": {"name": payload.get("name", "New Farmer"), "role": "farmer"}}
