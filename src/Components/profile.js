// src/Components/Profile.js
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { auth, db } from "../Firebase";
import {
  collection,
  doc,
  query,
  where,
  onSnapshot,
  updateDoc,
  arrayUnion,
  arrayRemove,
  limit
} from "firebase/firestore";

function Profile() {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch user info
  useEffect(() => {
    if (!userId) return;
    const userRef = doc(db, "users", userId);

    const unsubscribe = onSnapshot(userRef, (snapshot) => {
      const data = snapshot.data();
      setUser(data);
      setLoading(false);

      if (data && auth.currentUser) {
        setIsFollowing(data.followers?.includes(auth.currentUser.uid));
      }
    });

    return () => unsubscribe();
  }, [userId]);

  // Fetch user posts (limit first 9 for speed)
  useEffect(() => {
    if (!userId) return;
    const postsRef = collection(db, "posts");
    const q = query(postsRef, where("userId", "==", userId), limit(9));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data()
      }));
      setPosts(postsData);
    });

    return () => unsubscribe();
  }, [userId]);

  // Follow / Unfollow
  const toggleFollowUser = async () => {
    if (!auth.currentUser) return;

    const currentUserRef = doc(db, "users", auth.currentUser.uid);
    const targetUserRef = doc(db, "users", userId);

    if (isFollowing) {
      await updateDoc(currentUserRef, { following: arrayRemove(userId) });
      await updateDoc(targetUserRef, { followers: arrayRemove(auth.currentUser.uid) });
      setIsFollowing(false);
    } else {
      await updateDoc(currentUserRef, { following: arrayUnion(userId) });
      await updateDoc(targetUserRef, { followers: arrayUnion(auth.currentUser.uid) });
      setIsFollowing(true);
    }
  };

  if (loading) return <h3 style={styles.center}>Loading Profile...</h3>;
  if (!user) return <h3 style={styles.center}>User not found</h3>;

  return (
    <div style={styles.container}>
      <button onClick={() => navigate(-1)} style={styles.backBtn}>Back</button>

      <div style={styles.profileHeader}>
        <img
          src={user.profilePic || "https://via.placeholder.com/100"}
          alt={`${user.username}'s profile`}
          style={styles.profilePic}
        />
        <h2>{user.username}</h2>
        {auth.currentUser && userId !== auth.currentUser.uid && (
          <button
            onClick={toggleFollowUser}
            style={{ ...styles.followBtn, background: isFollowing ? "#555" : "#111" }}
          >
            {isFollowing ? "Following" : "Follow"}
          </button>
        )}
      </div>

      <div style={styles.stats}>
        <p><strong>{posts.length}</strong> posts</p>
        <p><strong>{user.followers?.length || 0}</strong> followers</p>
        <p><strong>{user.following?.length || 0}</strong> following</p>
      </div>

      <h3>Posts</h3>
      <div style={styles.postsGrid}>
        {posts.map((p) => (
          <img
            key={p.id}
            src={p.imageUrl || p.media}
            alt="User post"
            style={styles.postImage}
          />
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: "600px", margin: "auto", textAlign: "center" },
  backBtn: { padding: "5px 10px", margin: "10px", borderRadius: "5px", cursor: "pointer" },
  profileHeader: { display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", marginBottom: "15px" },
  profilePic: { width: "100px", height: "100px", borderRadius: "50%" },
  followBtn: { padding: "6px 18px", borderRadius: "5px", border: "none", color: "white", cursor: "pointer" },
  stats: { display: "flex", justifyContent: "space-around", marginBottom: "20px" },
  postsGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "5px" },
  postImage: { width: "100%", borderRadius: "5px", cursor: "pointer" },
  center: { textAlign: "center", marginTop: "50px" }
};

export default Profile;