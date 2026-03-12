import React, { useEffect, useState } from "react";
import { FaPaperPlane, FaPlusCircle } from "react-icons/fa";
import { db } from "../Firebase";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import Post from "./Post";

function Home({ currentUserData }) {
  const [posts, setPosts] = useState([]);
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const navigate = useNavigate();

  // Fetch posts
  useEffect(() => {
    const postsRef = collection(db, "posts");
    const q = query(postsRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      setPosts(postsData);
    });

    return () => unsubscribe();
  }, []);

  // Fetch suggested users (exclude current user)
  useEffect(() => {
    if (!currentUserData) return;

    const usersRef = collection(db, "users");

    const unsubscribe = onSnapshot(usersRef, (snapshot) => {
      const usersData = snapshot.docs
        .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
        .filter((u) => u.id !== currentUserData.uid);
      setSuggestedUsers(usersData);
    });

    return () => unsubscribe();
  }, [currentUserData]);

  const goToProfile = (userId) => navigate(`/profile/${userId}`);

  return (
    <div style={styles.container} className="home-container">
      {/* Navbar */}
      <div style={styles.navbar} className="home-navbar">
        <h2>Saitah</h2>
        <div style={styles.navIcons} className="home-nav-icons">
          {/* Message Icon */}
          <FaPaperPlane
            size={24}
            style={{ cursor: "pointer" }}
            onClick={() => navigate("/messages")}
          />
          {/* Upload Icon */}
          <FaPlusCircle
            size={24}
            style={{ cursor: "pointer" }}
            onClick={() => navigate("/upload")}
          />
        </div>
      </div>

      {/* Suggested Users */}
      <div style={styles.suggested} className="home-suggested">
        <h4>Suggested for you</h4>
        <div style={{ display: "flex", gap: "15px", overflowX: "auto" }}>
          {suggestedUsers.map((u) => (
            <div
              key={u.id}
              style={{ display: "flex", flexDirection: "column", alignItems: "center" }}
              className="home-suggested-user"
              onClick={() => goToProfile(u.id)}
            >
              <img
                src={u.profilePic || "https://via.placeholder.com/50"}
                alt={u.username} // simplified alt text
                style={{ width: "50px", height: "50px", borderRadius: "50%" }}
                className="home-suggested-pic"
              />
              <p style={{ fontSize: "12px" }}>{u.username}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Feed */}
      {posts.map((p) => (
        <Post key={p.id} postId={p.id} currentUserData={currentUserData} />
      ))}
    </div>
  );
}

const styles = {
  container: { maxWidth: "600px", margin: "auto" },
  navbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 0",
  },
  navIcons: { display: "flex", gap: "15px" },
  suggested: { padding: "10px 0", borderBottom: "1px solid #ddd" },
};

export default Home;