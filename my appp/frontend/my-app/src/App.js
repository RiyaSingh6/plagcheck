import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import TextCheck from "./pages/TextCheck";
import FileCheck from "./pages/FileCheck";

export default function App() {
  return (
    <Router>
      <div style={{ display: "flex" }}>
        <Navbar />
        <div style={{ flex: 1, padding: "20px" }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/text-check" element={<TextCheck />} />
            <Route path="/file-check" element={<FileCheck />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}
