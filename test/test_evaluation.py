from app.services.evaluation_service import evaluate_candidate


def test_evaluation():
    result = evaluate_candidate(
        "Python FastAPI Docker",
        "Need Python and Docker",
        ["python", "fastapi", "docker"],
        ["python", "docker"],
        5
    )

    assert result["score"] > 0