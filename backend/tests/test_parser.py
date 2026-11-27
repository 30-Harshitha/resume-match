import pytest
from app.nlp.parser import normalize_text, extract_and_normalize_document, DocumentParseError

def test_normalize_text():
    sample = "Python  Developer\r\n\r\n\r\nExperienced with   FastAPI\xa0and “Docker”."
    cleaned = normalize_text(sample)
    assert "Python Developer" in cleaned
    assert 'with FastAPI and "Docker"' in cleaned
    assert "\r" not in cleaned

def test_parse_txt_document():
    raw_bytes = "Candidate with 5 years experience in Python and Kubernetes.".encode("utf-8")
    raw, norm = extract_and_normalize_document(raw_bytes, "resume.txt")
    assert "Python and Kubernetes" in norm
    assert len(raw) > 20

def test_short_document_error():
    short_bytes = "Too short".encode("utf-8")
    with pytest.raises(DocumentParseError):
        extract_and_normalize_document(short_bytes, "short.txt")

def test_unsupported_format_error():
    raw_bytes = b"Some content"
    with pytest.raises(DocumentParseError):
        extract_and_normalize_document(raw_bytes, "resume.exe")
