import React, { useEffect, useState } from "react";

function App() {
  const [message, setMessage] = useState("");
  const [response, setResponse] = useState(null);
  const API_URL = process.env.REACT_APP_API_URL;

  useEffect(() => {
    fetch(`${API_URL}/api/hello`)
      .then((res) => res.json())
      .then((data) => setMessage(data.message))
      .catch((err) => console.error("Error:", err));
  }, [API_URL]);

  const sendData = async () => {
    try {
      const res = await fetch(`${API_URL}/api/data`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Riya", role: "Developer" }),
      });
      const data = await res.json();
      setResponse(data); // show it in UI
    } catch (error) {
      console.error("Error sending data:", error);
    }
  };

  return (
    <div>
      <h1>{message}</h1>
      <button onClick={sendData}>Send Data</button>
      {response && (
        <pre>{JSON.stringify(response, null, 2)}</pre>
      )}
    </div>
  );
}

export default App;
