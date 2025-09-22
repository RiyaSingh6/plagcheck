from flask import Flask, jsonify, request
from flask_cors import CORS
import requests
import os

app = Flask(__name__)
CORS(app)  # Allow React frontend to access

# Use environment variable for API key (safer than hardcoding)
WINSTON_KEY = "wHG1PD2iT1yTAHNEbZroQZeqzuns9lU65dbIe9EC1cf92658"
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

if __name__ == "__main__":
    app.run(debug=True)
