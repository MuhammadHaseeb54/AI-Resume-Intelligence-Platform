from app.services.resume_service import process_resume_text


def test_resume_processing():
    text = "5 years experience in Python and FastAPI"

    result = process_resume_text(text)

    assert "python" in result["skills"]
    assert result["experience"] == 5