import re
from typing import List, Dict, Any, Tuple
import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
from app.core.config import settings
from app.nlp.taxonomies import TRANSFERABLE_CONCEPTS

class SemanticMatcher:
    def __init__(self):
        try:
            self.model = SentenceTransformer(settings.SENTENCE_TRANSFORMER_MODEL)
        except Exception:
            self.model = None

    def segment_sentences(self, text: str) -> List[str]:
        """Splits resume text into clean bullet points and sentences."""
        # Split by bullet points, newlines, and sentence punctuation
        lines = re.split(r'[\n\r•\-\*\u2022\u2023\u25E6\u2043\u2219]+', text)
        sentences = []
        for line in lines:
            line = line.strip()
            if len(line) < 15:
                continue
            # Further split very long paragraphs into individual sentences
            sub = re.split(r'(?<=[.!?])\s+', line)
            for s in sub:
                s = s.strip()
                if len(s) >= 15:
                    sentences.append(s)
        return sentences if sentences else [text[:200]]

    def match_requirements(
        self,
        resume_text: str,
        requirements: List[str],
        candidate_skills: List[str],
        threshold: float = 0.68
    ) -> Tuple[float, List[Dict[str, Any]], List[Dict[str, Any]]]:
        """
        Encodes each requirement and matches it against candidate resume sentences.
        Returns:
            - avg_semantic_score: float (0.0 to 1.0)
            - requirement_evidence: List of evidence items with matching technique
            - transferable_skills: List of detected transferable skills
        """
        if not requirements or not resume_text.strip():
            return 0.0, [], []

        sentences = self.segment_sentences(resume_text)
        evidence_results = []
        scores = []
        detected_transferable = []

        # If sentence-transformers model is loaded
        if self.model:
            try:
                # Precompute sentence embeddings
                sentence_embeddings = self.model.encode(sentences, convert_to_numpy=True, normalize_embeddings=True)
                req_embeddings = self.model.encode(requirements, convert_to_numpy=True, normalize_embeddings=True)

                # Similarity matrix: (num_requirements x num_sentences)
                sim_matrix = np.dot(req_embeddings, sentence_embeddings.T)

                for i, req in enumerate(requirements):
                    req_lower = req.lower()
                    best_sent_idx = int(np.argmax(sim_matrix[i]))
                    best_score = float(sim_matrix[i][best_sent_idx])
                    best_sentence = sentences[best_sent_idx]

                    # Check for direct lexical presence in skills or text
                    is_direct_skill = any(skill in req_lower or req_lower in skill for skill in candidate_skills)
                    is_direct_text = req_lower in resume_text.lower()

                    # Check transferable concept mapping
                    transferable_match = None
                    for known_tech, related_list in TRANSFERABLE_CONCEPTS.items():
                        if known_tech in candidate_skills:
                            for rel in related_list:
                                if rel in req_lower:
                                    transferable_match = f"Experience with '{known_tech}' is transferable to '{req}'"
                                    detected_transferable.append({
                                        "candidate_skill": known_tech,
                                        "job_requirement": req,
                                        "relationship": f"Transferable engineering concept ({rel})"
                                    })
                                    break

                    # Classification
                    if is_direct_skill or is_direct_text:
                        technique = "Direct Lexical"
                        confidence = "High"
                        adjusted_score = max(best_score, 0.88)
                    elif best_score >= threshold:
                        technique = "Semantic Similarity"
                        confidence = "Medium" if best_score < 0.80 else "High"
                        adjusted_score = best_score
                    elif transferable_match:
                        technique = "Transferable Concept"
                        confidence = "Medium"
                        adjusted_score = max(best_score, 0.72)
                    else:
                        technique = "Missing"
                        confidence = "Needs Review"
                        adjusted_score = best_score * 0.40

                    scores.append(adjusted_score)
                    evidence_results.append({
                        "requirement": req,
                        "evidence_snippet": best_sentence if best_score >= (threshold - 0.15) else "No direct or strong contextual evidence found in submitted text.",
                        "technique": technique,
                        "similarity_score": round(best_score, 4),
                        "confidence": confidence,
                        "is_required": True,
                        "recruiter_confirmed": None
                    })

                avg_score = round(float(np.mean(scores)), 4) if scores else 0.0
                return avg_score, evidence_results, detected_transferable

            except Exception as e:
                # In case of tensor failure, fallback to lexical matching
                pass

        # Lightweight lexical fallback if model unavailable
        for req in requirements:
            req_lower = req.lower()
            matched = any(s in req_lower for s in candidate_skills)
            score = 0.85 if matched else 0.20
            evidence_results.append({
                "requirement": req,
                "evidence_snippet": f"Keyword check for '{req}'" if matched else "Not identified in resume",
                "technique": "Direct Lexical" if matched else "Missing",
                "similarity_score": score,
                "confidence": "Medium" if matched else "Needs Review",
                "is_required": True,
                "recruiter_confirmed": None
            })
            scores.append(score)

        return (round(float(np.mean(scores)), 4) if scores else 0.0), evidence_results, detected_transferable

semantic_matcher = SemanticMatcher()
