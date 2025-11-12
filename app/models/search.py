# app/models/search.py
from pydantic import BaseModel
from typing import List

class SearchResult(BaseModel):
    id: int
    score: float
    title: str
    snippet: str

class SearchResponse(BaseModel):
    ok: bool
    service: str
    query: str
    count: int
    results: List[SearchResult]
