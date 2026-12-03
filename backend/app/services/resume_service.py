import io
from typing import Optional
from fastapi import HTTPException, UploadFile
from app.ai_engine.parser import parse_resume_structured


def process_resume_text(text: str):
    structured = parse_resume_structured(text)
    return {
        "skills": structured["skills"],
        "experience": structured["years_experience"],
        "structured": structured,
    }


async def extract_text_from_upload(
    resume_file: Optional[UploadFile] = None,
    resume_text: Optional[str] = None,
) -> str:
    """Extract and combine readable resume text from an uploaded PDF/DOCX/TXT file and optional pasted text."""
    pasted = (resume_text or "").strip()
    if not pasted and not resume_file:
        raise HTTPException(
            status_code=400,
            detail="Upload a PDF/DOCX/TXT file or paste resume text.",
        )

    extracted_file_text = ""

    if resume_file:
        file_bytes = await resume_file.read()
        if not file_bytes:
            raise HTTPException(status_code=400, detail="Uploaded file is empty (0 bytes).")
        filename_lower = (resume_file.filename or "").lower()

        if filename_lower.endswith(".pdf"):
            try:
                import pypdf

                reader = pypdf.PdfReader(io.BytesIO(file_bytes))
                extracted_file_text = "\n".join(
                    [page.extract_text() or "" for page in reader.pages]
                ).strip()
                if not extracted_file_text and not pasted:
                    raise HTTPException(
                        status_code=400,
                        detail="No readable text found in this PDF (it may be scanned image-only). Please paste resume text or upload a text-based PDF/DOCX.",
                    )
            except HTTPException:
                raise
            except Exception as e:
                raise HTTPException(status_code=400, detail=f"Failed to read PDF file: {str(e)}")

        elif filename_lower.endswith(".docx"):
            try:
                import docx

                doc = docx.Document(io.BytesIO(file_bytes))
                parts = [p.text for p in doc.paragraphs if p.text.strip()]
                for table in doc.tables:
                    for row in table.rows:
                        row_text = " | ".join(
                            cell.text.strip() for cell in row.cells if cell.text.strip()
                        )
                        if row_text:
                            parts.append(row_text)
                extracted_file_text = "\n".join(parts).strip()
                if not extracted_file_text and not pasted:
                    raise HTTPException(
                        status_code=400,
                        detail="No readable text found in this DOCX file.",
                    )
            except HTTPException:
                raise
            except Exception as e:
                raise HTTPException(status_code=400, detail=f"Failed to read DOCX file: {str(e)}")

        elif filename_lower.endswith(".txt"):
            extracted_file_text = file_bytes.decode(errors="ignore").strip()
            if not extracted_file_text and not pasted:
                raise HTTPException(status_code=400, detail="Uploaded TXT file has no readable text.")

        else:
            raise HTTPException(
                status_code=400,
                detail="Unsupported file format. Please upload PDF (.pdf), DOCX (.docx), or TXT (.txt) file.",
            )

    if pasted and extracted_file_text:
        final_resume = f"{pasted}\n\n{extracted_file_text}"
    elif pasted:
        final_resume = pasted
    else:
        final_resume = extracted_file_text.strip()

    if not final_resume:
        raise HTTPException(
            status_code=400,
            detail="Could not extract text from resume. Please paste resume text or upload a valid file.",
        )

    return final_resume
