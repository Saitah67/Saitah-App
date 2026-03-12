// src/Components/PublicRoute.js
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { auth, db } from "../Firebase";
import { doc, getDoc } from "firebase/firestore";

function PublicRoute({ children }) {
  const [loading, setLoading] = useState(true);
  const [currentUserData, setCurrentUserData] = useState(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        try {
          const userRef = doc(db, "users", user.uid);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            setCurrentUserData({ uid: user.uid, ...userSnap.data() });
          } else {
            setCurrentUserData({ uid: user.uid, email: user.email, username: user.displayName || "User" });
          }
        } catch (err) {
          console.error("Error fetching user data:", err);
        }
      } else {
        setCurrentUserData(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) return <p style={{ textAlign: "center", marginTop: 50 }}>Loading...</p>;

  if (currentUserData) return <Navigate to="/home" replace />; // Redirect logged-in users

  return children;
}

export default PublicRoute;