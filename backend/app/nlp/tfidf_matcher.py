from typing import List, Dict, Any, Tuple
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

class TfidfLexicalMatcher:
    def __init__(self):
        self.vectorizer = TfidfVectorizer(
            ngram_range=(1, 2),
            stop_words="english",
            max_features=5000,
            sublinear_tf=True
        )

    def calculate_similarity(self, resume_text: str, job_text: str, top_n_terms: int = 8) -> Tuple[float, List[Dict[str, Any]]]:
        """
        Calculates lexical cosine similarity using TF-IDF and extracts
        the highest-contributing terms to the inner dot-product score.
        """
        if not resume_text.strip() or not job_text.strip():
            return 0.0, []

        try:
            # Fit vectorizer on the pair
            tfidf_matrix = self.vectorizer.fit_transform([resume_text, job_text])
            feature_names = self.vectorizer.get_feature_names_out()

            # Normalized TF-IDF vectors
            resume_vec = tfidf_matrix[0].toarray()[0]
            job_vec = tfidf_matrix[1].toarray()[0]

            # Cosine similarity is the dot product of L2-normalized vectors
            sim = float(cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0])
            sim = round(max(0.0, min(1.0, sim)), 4)

            # Element-wise contribution to dot product: resume_vec[i] * job_vec[i]
            contributions = resume_vec * job_vec
            top_indices = np.argsort(contributions)[::-1]

            top_terms = []
            for idx in top_indices:
                score = float(contributions[idx])
                if score > 0.001:
                    term = feature_names[idx]
                    top_terms.append({
                        "term": term,
                        "contribution": round(score, 4),
                        "resume_tfidf": round(float(resume_vec[idx]), 4),
                        "job_tfidf": round(float(job_vec[idx]), 4)
                    })
                if len(top_terms) >= top_n_terms:
                    break

            return sim, top_terms

        except Exception as e:
            return 0.0, [{"error": f"TF-IDF calculation issue: {str(e)}"}]

tfidf_matcher = TfidfLexicalMatcher()
