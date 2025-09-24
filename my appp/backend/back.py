from flask import Flask, jsonify, request
from flask_cors import CORS
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import requests
import os
import docx
import PyPDF2

app = Flask(__name__)
CORS(app)  # Allow React frontend

# -------------------------
# Winston AI API (Plagiarism)
# -------------------------
WINSTON_KEY = "FCnZEJIVLNAlSx5BpJ6vrWHygAACY1SjC5Rk1kxj5572ca7e"
WINSTON_URL = "https://api.gowinston.ai/v2/plagiarism"

def check_plagiarism_api(text, language="en", country="us"):
    headers = {
        "Authorization": f"Bearer {WINSTON_KEY}",
        "Content-Type": "application/json"
    }
    payload = {
        "text": text,
        "language": language,
        "country": country,
        "excluded_sources": []
    }
    response = requests.post(WINSTON_URL, headers=headers, json=payload, timeout=30)
    response.raise_for_status()
    data = response.json()

    results = []
    sources = data.get("sources", [])
    for source in sources:
        score = source.get("score", 0)
        if score > 20:
            url = source.get("url")
            sequences = [p.get("sequence") for p in source.get("plagiarismFound", [])]
            results.append({
                "url": url,
                "score": score,
                "plagiarism_sequences": sequences
            })

    results.sort(key=lambda x: x["score"], reverse=True)
    return results

@app.route("/api/check", methods=["POST"])
def check_plagiarism():
    try:
        text = request.json.get("text")
        if not text:
            return jsonify({"error": "No text provided"}), 400
        results = check_plagiarism_api(text)
        return jsonify({"results": results})
    except requests.exceptions.RequestException as e:
        return jsonify({"error": str(e)}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -------------------------
# File Similarity Functions
# -------------------------
def read_file(file):
    """Read txt, docx, pdf and return extracted text."""
    filename = file.filename.lower()

    if filename.endswith(".txt"):
        return file.read().decode("utf-8", errors="ignore")

    elif filename.endswith(".docx"):
        file.stream.seek(0)
        doc = docx.Document(file.stream)
        return "\n".join([p.text for p in doc.paragraphs])

    elif filename.endswith(".pdf"):
        file.stream.seek(0)
        reader = PyPDF2.PdfReader(file.stream)
        text = ""
        for page in reader.pages:
            text += page.extract_text() or ""
        return text

    else:
        raise ValueError("Unsupported file format. Please upload .txt, .docx, or .pdf")


def vectorize(texts):
    vectorizer = TfidfVectorizer()
    tfidf_matrix = vectorizer.fit_transform(texts)
    return tfidf_matrix.toarray()

def similarity(doc1, doc2):
    return cosine_similarity([doc1], [doc2])[0][0]

@app.route('/upload', methods=['POST'])
def upload_files():
    if 'file1' not in request.files or 'file2' not in request.files:
        return jsonify({"error": "Please upload both files"}), 400

    file1 = request.files['file1']
    file2 = request.files['file2']

    if file1.filename == '' or file2.filename == '':
        return jsonify({"error": "Please select both files"}), 400

    try:
        text1 = read_file(file1)
        text2 = read_file(file2)
    except ValueError as ve:
        return jsonify({"error": str(ve)}), 400

    vectors = vectorize([text1, text2])
    sim_score = similarity(vectors[0], vectors[1])
    sim_score = round(sim_score * 100, 2)

    student_a = os.path.splitext(file1.filename)[0]
    student_b = os.path.splitext(file2.filename)[0]

    return jsonify({
        "student_a": student_a,
        "student_b": student_b,
        "similarity": sim_score
    })


# -------------------------
if __name__ == "__main__":
    app.run(debug=True)
