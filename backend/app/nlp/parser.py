import io
import re
from pathlib import Path
from typing import Tuple

class DocumentParseError(Exception):
    pass

def normalize_text(text: str) -> str:
    """Cleans text while preserving sentence structure and case sensitivity."""
    if not text:
        return ""
    # Replace non-breaking spaces and irregular whitespace
    text = text.replace('\xa0', ' ').replace('\r\n', '\n').replace('\r', '\n')
    # Replace smart quotes with standard quotes
    text = text.replace('“', '"').replace('”', '"').replace('‘', "'").replace('’', "'")
    text = text.replace('–', '-').replace('—', '-')
    # Normalize multiple spaces per line but keep line breaks
    lines = [re.sub(r'[ \t]+', ' ', line).strip() for line in text.split('\n')]
    # Collapse 3+ newlines to 2
    cleaned = '\n'.join(lines)
    cleaned = re.sub(r'\n{3,}', '\n\n', cleaned)
    return cleaned.strip()

def parse_pdf_bytes(file_bytes: bytes) -> str:
    """Extracts raw text from PDF bytes using pypdf or pdfplumber."""
    extracted_text = []
    
    # Try pypdf first
    try:
        from pypdf import PdfReader
        reader = PdfReader(io.BytesIO(file_bytes))
        for page in reader.pages:
            t = page.extract_text()
            if t:
                extracted_text.append(t)
    except Exception as e:
        # Fallback to pdfplumber
        try:
            import pdfplumber
            with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
                for page in pdf.pages:
                    t = page.extract_text()
                    if t:
                        extracted_text.append(t)
        except Exception as inner_e:
            raise DocumentParseError(f"Failed to extract text from PDF: {str(e)} / {str(inner_e)}")
            
    full_text = "\n".join(extracted_text)
    if not full_text.strip():
        raise DocumentParseError("The PDF document contains no readable text or consists entirely of scanned images.")
    return full_text

def parse_docx_bytes(file_bytes: bytes) -> str:
    """Extracts raw text from DOCX bytes using python-docx."""
    try:
        import docx
        doc = docx.Document(io.BytesIO(file_bytes))
        paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
        # Also extract table text
        for table in doc.tables:
            for row in table.rows:
                row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                if row_text:
                    paragraphs.append(row_text)
        full_text = "\n".join(paragraphs)
        if not full_text.strip():
            raise DocumentParseError("The DOCX document is empty.")
        return full_text
    except Exception as e:
        raise DocumentParseError(f"Failed to parse DOCX file: {str(e)}")

def parse_txt_bytes(file_bytes: bytes) -> str:
    """Extracts text from TXT bytes trying common encodings."""
    for enc in ['utf-8', 'latin-1', 'cp1252', 'utf-16']:
        try:
            return file_bytes.decode(enc)
        except UnicodeDecodeError:
            continue
    raise DocumentParseError("Unable to decode text document with standard encodings.")

def extract_and_normalize_document(file_bytes: bytes, filename: str) -> Tuple[str, str]:
    """
    Ingests document bytes, determines type by extension, extracts raw text,
    and returns (raw_text, normalized_text).
    """
    ext = Path(filename).suffix.lower()
    if ext == ".pdf":
        raw = parse_pdf_bytes(file_bytes)
    elif ext in [".docx", ".doc"]:
        raw = parse_docx_bytes(file_bytes)
    elif ext in [".txt", ".md", ".rtf"]:
        raw = parse_txt_bytes(file_bytes)
    else:
        raise DocumentParseError(f"Unsupported file format '{ext}'. Supported formats: .pdf, .docx, .txt")

    normalized = normalize_text(raw)
    if len(normalized.strip()) < 20:
        raise DocumentParseError("Extracted text is too short to be a valid resume (minimum 20 characters required).")
        
    return raw, normalized
