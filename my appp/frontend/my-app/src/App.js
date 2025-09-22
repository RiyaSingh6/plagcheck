import React, { useState } from "react";

function App() {
  const [text, setText] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

  const checkPlagiarism = async () => {
    if (!text.trim()) return;

    setLoading(true);
    setError(null);
    setResults([]);

    try {
      const res = await fetch(`${API_URL}/api/check`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();

      if (data.error) {
        setError(data.error);
      } else {
        setResults(data.results);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "800px", margin: "40px auto", fontFamily: "Arial" }}>
      <h2>Plagiarism Checker</h2>
      <textarea
        style={{ width: "100%", height: "150px" }}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste your text here..."
      />
      <br />
      <button onClick={checkPlagiarism} style={{ padding: "10px 20px", marginTop: "10px" }}>
        Check Plagiarism
      </button>

      {loading && <p>Checking...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {results.length > 0 && (
        <div style={{ marginTop: "20px" }}>
          {results.map((r, i) => (
            <div key={i} style={{ marginBottom: "20px" }}>
              <b>{i + 1}. URL:</b> <a href={r.url} target="_blank" rel="noreferrer">{r.url}</a>{" "}
              <b>Score:</b> {r.score}%
              <ul>
                {r.plagiarism_sequences.map((seq, idx) => (
                  <li key={idx}>{seq}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {results.length === 0 && !loading && !error && <p>No results yet.</p>}
    </div>
  );
}

export default App;
