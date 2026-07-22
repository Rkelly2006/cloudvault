from fastapi import APIRouter
from pydantic import BaseModel

from app.services.semantic import rank, recommend

router = APIRouter(tags=["Search"])


class Candidate(BaseModel):
    id: str
    text: str = ""


class SearchBody(BaseModel):
    query: str
    candidates: list[Candidate] = []


@router.post("/search")
def semantic_search(body: SearchBody):
    cands = [c.model_dump() for c in body.candidates]
    ranked = rank(body.query, cands)
    return {"ranked": ranked}


class RecommendBody(BaseModel):
    user_id: str
    recent: list[dict] = []


@router.post("/recommend")
def recommendations(body: RecommendBody):
    return {"recommendations": recommend(body.user_id, body.recent)}
