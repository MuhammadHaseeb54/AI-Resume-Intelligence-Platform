from pydantic import BaseModel


class EvaluationResponse(BaseModel):
    candidate_id: int
    score: float
    explanation: str

    class Config:
        from_attributes = True