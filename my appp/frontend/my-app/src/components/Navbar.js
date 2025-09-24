import React from "react";
import { NavLink } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
  return (
    <div className="sidebar">
      <h2>PlagCheck</h2>
      <NavLink to="/" className="nav-link" end>
        Home
      </NavLink>
      <NavLink to="/text-check" className="nav-link">
        Check Text
      </NavLink>
      <NavLink to="/file-check" className="nav-link">
        Check File
      </NavLink>
    </div>
  );
}
