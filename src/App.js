// src/App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./Components/Home";
import SignUp from "./Components/SignUp";
import Reels from "./Components/Reels";
import UploadPost from "./Components/UploadPost";
import Post from "./Components/Post";
import CreateReel from "./Components/CreateReel";
import Navbar from "./Components/Navbar";
import LogIn from "./Components/LogIn";
import BottomNav from "./Components/BottomNav";
import Profile from "./Components/profile";
import Messages from "./Components/Messages"; // <-- import Messages
import ProtectedRoute from "./Components/ProtectedRoute";
import logo from "./assets/saitah.png";

function App() {
  return (
    <Router>
      <div style={{ paddingBottom: "60px" }}> {/* bottom nav space */}
        <Navbar />

        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LogIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/post" element={<Post />} /> {/* posts viewable by anyone */}

          {/* Protected routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />
          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reels"
            element={
              <ProtectedRoute>
                <Reels />
              </ProtectedRoute>
            }
          />
          <Route
            path="/upload"
            element={
              <ProtectedRoute>
                <UploadPost />
              </ProtectedRoute>
            }
          />
          <Route
            path="/create"
            element={
              <ProtectedRoute>
                <CreateReel />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/:userId"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* Messages route */}
          <Route
            path="/messages"
            element={
              <ProtectedRoute>
                <Messages />
              </ProtectedRoute>
            }
          />
        </Routes>

        <BottomNav />
      </div>
    </Router>
  );
}

export default App;