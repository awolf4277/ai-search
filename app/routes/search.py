# app/routes/search.py
from fastapi import APIRouter, HTTPException, Query
from typing import List
from app.models.search import SearchResult, SearchResponse

router = APIRouter(prefix="/search", tags=["search"])

# Tiny in-memory "index"
DOCUMENTS = [
    {
        "id": 1,
        "title": "Intro to FastAPI",
        "content": "FastAPI is a modern, fast Python web framework for building APIs.",
    },
    {
        "id": 2,
        "title": "Building a Search API",
        "content": "Learn how to build a simple search API using Python and FastAPI.",
    },
    {
        "id": 3,
        "title": "Deploying to Render",
        "content": "Render is a great choice for deploying small FastAPI services.",
    },
]

@router.get("", response_model=SearchResponse)
async def search(q: str = Query(..., min_length=1, description="Search query")):
    query = q.lower().strip()
    if not query:
        raise HTTPException(status_code=400, detail="Query cannot be empty")

    results: List[SearchResult] = []
    for doc in DOCUMENTS:
        text = f"{doc['title']} {doc['content']}".lower()
        if query in text:
            score = text.count(query)  # super simple scoring
            snippet = doc["content"][:140]
            results.append(
                SearchResult(
                    id=doc["id"],
                    score=float(score),
                    title=doc["title"],
                    snippet=snippet,
                )
            )

    # Sort by best score desc
    results.sort(key=lambda r: r.score, reverse=True)

    return SearchResponse(
        ok=True,
        service="ai-search",
        query=query,
        count=len(results),
        results=results,
    )
