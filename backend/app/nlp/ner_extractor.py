import re
from typing import Dict, List, Any, Tuple
import spacy
from spacy.matcher import PhraseMatcher
from app.core.config import settings
from app.nlp.taxonomies import (
    PROGRAMMING_LANGUAGES,
    FRAMEWORKS,
    TOOLS_AND_PLATFORMS,
    CERTIFICATIONS,
    EDUCATION_DEGREES,
    JOB_TITLES
)

class EntityExtractionPipeline:
    def __init__(self):
        try:
            self.nlp = spacy.load(settings.SPACY_MODEL)
        except Exception:
            # Fallback to blank english model if model pack unavailable
            self.nlp = spacy.blank("en")
            
        self.matcher = PhraseMatcher(self.nlp.vocab, attr="LOWER")
        self._init_matchers()

    def _init_matchers(self):
        def add_patterns(category: str, terms: List[str]):
            patterns = [self.nlp.make_doc(text) for text in terms]
            self.matcher.add(category, patterns)

        add_patterns("PROG_LANG", PROGRAMMING_LANGUAGES)
        add_patterns("FRAMEWORK", FRAMEWORKS)
        add_patterns("TOOL_PLATFORM", TOOLS_AND_PLATFORMS)
        add_patterns("CERTIFICATION", CERTIFICATIONS)
        add_patterns("DEGREE", EDUCATION_DEGREES)
        add_patterns("JOB_TITLE", JOB_TITLES)

    def extract_experience_years(self, text: str) -> Tuple[float, List[str]]:
        """Extracts declared years of experience and duration mentions."""
        snippets = []
        years_found = []
        
        # Regex patterns for experience statements
        patterns = [
            r'(\d+(?:\.\d+)?)\+?\s*(?:years?|yrs?)(?:\s+of)?\s+(?:experience|exp|background|track record)',
            r'(?:experience|worked for)\s*(?:of)?\s*(\d+(?:\.\d+)?)\+?\s*(?:years?|yrs?)',
            r'(\d+)\s*[-–to]+\s*(\d+)\s*(?:years?|yrs?)\s+experience'
        ]
        
        for pat in patterns:
            for match in re.finditer(pat, text, re.IGNORECASE):
                snippets.append(match.group(0))
                if len(match.groups()) == 1 and match.group(1):
                    try:
                        years_found.append(float(match.group(1)))
                    except ValueError:
                        pass
                elif len(match.groups()) == 2 and match.group(2):
                    try:
                        # Take upper bound of range
                        years_found.append(float(match.group(2)))
                    except ValueError:
                        pass

        # Also search date ranges like (2018 - 2024, 2020 - Present)
        year_ranges = re.findall(r'\b(20\d\d|19\d\d)\s*[-–]\s*(20\d\d|present|current)\b', text, re.IGNORECASE)
        calculated_years = 0.0
        current_year = 2026
        for start, end in year_ranges:
            try:
                s_yr = int(start)
                e_yr = current_year if end.lower() in ['present', 'current'] else int(end)
                diff = max(0, e_yr - s_yr)
                calculated_years += diff
                snippets.append(f"{start} - {end} (~{diff} yrs)")
            except ValueError:
                continue

        if years_found:
            est_years = max(years_found)
        elif calculated_years > 0:
            est_years = min(calculated_years, 20.0) # Cap estimated cumulative overlap
        else:
            est_years = None
            
        return est_years, list(set(snippets))

    def extract(self, text: str) -> Dict[str, Any]:
        """
        Runs spaCy doc processing, entity matching, and extracts categorized entities
        with exact character spans for in-text visual highlighting.
        """
        doc = self.nlp(text)
        matches = self.matcher(doc)

        skills_set = set()
        prog_langs = set()
        frameworks = set()
        tools = set()
        certs = set()
        degrees = set()
        titles = set()
        entity_spans = []

        seen_spans = set()

        for match_id, start, end in matches:
            span = doc[start:end]
            rule_id = self.nlp.vocab.strings[match_id]
            span_text = span.text.strip()
            
            # Record span for frontend visual highlighting
            span_key = (span.start_char, span.end_char)
            if span_key not in seen_spans:
                seen_spans.add(span_key)
                entity_spans.append({
                    "start": span.start_char,
                    "end": span.end_char,
                    "text": span_text,
                    "label": rule_id
                })

            lower = span_text.lower()
            if rule_id == "PROG_LANG":
                prog_langs.add(lower)
                skills_set.add(lower)
            elif rule_id == "FRAMEWORK":
                frameworks.add(lower)
                skills_set.add(lower)
            elif rule_id == "TOOL_PLATFORM":
                tools.add(lower)
                skills_set.add(lower)
            elif rule_id == "CERTIFICATION":
                certs.add(span_text)
            elif rule_id == "DEGREE":
                degrees.add(span_text)
            elif rule_id == "JOB_TITLE":
                titles.add(span_text)

        # Detect education degrees and major mentions
        education_list = []
        for deg in degrees:
            education_list.append({
                "degree": deg,
                "confidence": "High",
                "status": "Found in document"
            })

        # Experience estimation
        exp_years, exp_snippets = self.extract_experience_years(text)

        # Audit uncertain or missing fields
        uncertain_fields = []
        if not education_list:
            uncertain_fields.append("Education credential not found (requires human verification)")
        if not certs:
            uncertain_fields.append("Certifications not specified")
        if exp_years is None:
            uncertain_fields.append("Explicit years of experience not parsed (check work history dates)")

        # Calculate extraction confidence
        confidence = 0.50
        if skills_set:
            confidence += min(0.30, len(skills_set) * 0.04)
        if education_list:
            confidence += 0.10
        if exp_years is not None:
            confidence += 0.10

        confidence = round(min(0.98, confidence), 2)

        return {
            "technical_skills": sorted(list(skills_set)),
            "programming_languages": sorted(list(prog_langs)),
            "frameworks": sorted(list(frameworks)),
            "tools_and_platforms": sorted(list(tools)),
            "certifications": sorted(list(certs)),
            "education": education_list,
            "job_titles": sorted(list(titles)),
            "experience_years": exp_years,
            "experience_snippets": exp_snippets,
            "entity_spans": sorted(entity_spans, key=lambda x: x["start"]),
            "uncertain_fields": uncertain_fields,
            "extraction_confidence": confidence
        }

# Global singleton pipeline
ner_pipeline = EntityExtractionPipeline()
