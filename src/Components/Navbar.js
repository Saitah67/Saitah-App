import React from "react";
import { Link } from "react-router-dom";
import { FaHome, FaVideo, FaPlusCircle } from "react-icons/fa";
import logo from "../assets/saitah.png";

function Navbar() {
  return (
    <nav style={styles.navbar}>
      <div style={styles.left}>
        <img src={logo} alt="Saitah Logo" style={styles.logo} />
        <h2>Saitah</h2>
      </div>

      <div style={styles.right}>
        <Link to="/home" style={styles.link}>
          <FaHome size={24} />
        </Link>

        <Link to="/reels" style={styles.link}>
          <FaVideo size={24} />
        </Link>

        <Link to="/upload" style={styles.link}>
          <FaPlusCircle size={24} />
        </Link>

        <Link to="/signup" style={styles.link}>
          <FaPlusCircle size={24} />
        </Link>
      </div>
    </nav>
  );
}

const styles = {
  navbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 20px",
    borderBottom: "1px solid #ddd",
    background: "white",
    position: "sticky",
    top: 0,
    zIndex: 1000
  },

  left: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    fontWeight: "bold",
    fontSize: "20px"
  },

  logo: {
    width: "35px",
    height: "35px",
    objectFit: "contain"
  },

  right: {
    display: "flex",
    gap: "20px"
  },

  link: {
    color: "black",
    textDecoration: "none"
  }
};

export default Navbar;