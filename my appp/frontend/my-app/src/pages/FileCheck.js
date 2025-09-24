import React, { useState } from "react";

export default function FileCheck() {
  const [file1, setFile1] = useState(null);
  const [file2, setFile2] = useState(null);
  const [fileResult, setFileResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

  const checkFileSimilarity = async () => {
    if (!file1 || !file2) {
      setError("Please select two files.");
      return;
    }

    setLoading(true);
    setError(null);
    setFileResult(null);

    try {
      const formData = new FormData();
      formData.append("file1", file1);
      formData.append("file2", file2);

      const res = await fetch(`${API_URL}/upload`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (data.error) setError(data.error);
      else
        setFileResult(
          `${data.student_a} is ${data.similarity}% similar to ${data.student_b}`
        );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>File Similarity Checker</h2>
      <input
        type="file"
        onChange={(e) => setFile1(e.target.files[0])}
        accept=".txt,.docx,.pdf"
      />
      <br />
      <input
        type="file"
        onChange={(e) => setFile2(e.target.files[0])}
        accept=".txt,.docx,.pdf"
      />
      <br />
      <button onClick={checkFileSimilarity} style={{ padding: "10px 20px", marginTop: "10px" }}>
        Compare Files
      </button>

      {loading && <p>Checking...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {fileResult && <div style={{ marginTop: "20px", fontWeight: "bold" }}>{fileResult}</div>}
    </div>
  );
}
