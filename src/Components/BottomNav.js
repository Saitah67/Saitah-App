import React from "react";
import { FaHome, FaVideo, FaPlusSquare, FaUser } from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";

function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { icon: <FaHome size={24} />, path: "/home" },
    { icon: <FaVideo size={24} />, path: "/reels" },
    { icon: <FaPlusSquare size={24} />, path: "/upload" },
    { icon: <FaUser size={24} />, path: "/profile" }
  ];

  return (
    <div style={{
      position: "fixed", bottom: 0, left: 0, right: 0,
      height: "60px", background: "#fff", display: "flex",
      justifyContent: "space-around", alignItems: "center",
      borderTop: "1px solid #ddd", zIndex: 100
    }}>
      {navItems.map((item, index) => (
        <div key={index} onClick={() => navigate(item.path)}
             style={{ color: location.pathname === item.path ? "#000" : "#888", cursor: "pointer" }}>
          {item.icon}
        </div>
      ))}
    </div>
  );
}

export default BottomNav;