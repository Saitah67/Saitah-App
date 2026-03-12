// src/Components/Reels.js
import React, { useState, useEffect, useRef } from "react";
import {
  FaHeart,
  FaComment,
  FaShare,
  FaVolumeMute,
  FaVolumeUp,
  FaUserPlus,
  FaBookmark,
} from "react-icons/fa";
import { db } from "../Firebase";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  increment,
} from "firebase/firestore";

function Reels({ currentUserData }) {
  const [reels, setReels] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [commentText, setCommentText] = useState({});
  const [lastTap, setLastTap] = useState(0);
  const [showHeart, setShowHeart] = useState(null);
  const containerRef = useRef(null);
  const startY = useRef(null);
  const viewedReels = useRef(new Set());
  const progressRefs = useRef([]);
  const videoRefs = useRef([]);

  // Fetch reels from Firestore
  useEffect(() => {
    const reelsRef = collection(db, "reels");
    const q = query(reelsRef, orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reelsData = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      setReels(reelsData);
    });
    return () => unsubscribe();
  }, []);

  // Auto-play active reel and manage progress
  useEffect(() => {
    if (reels.length === 0) return;

    reels.forEach((_, i) => {
      const videoEl = videoRefs.current[i];
      if (!videoEl) return;

      if (i === activeIndex || i === activeIndex + 1 || i === activeIndex - 1) {
        videoEl.preload = "auto";
      }

      if (i === activeIndex) {
        videoEl.play().catch(() => {});
        const reel = reels[activeIndex];
        if (!viewedReels.current.has(reel.id)) {
          viewedReels.current.add(reel.id);
          const reelRef = doc(db, "reels", reel.id);
          updateDoc(reelRef, { views: increment(1) });
        }
      } else {
        videoEl.pause();
      }
    });

    // Progress bar animation
    const videoEl = videoRefs.current[activeIndex];
    if (!videoEl) return;
    const duration = videoEl.duration || 5;
    let startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / (duration * 1000);
      const progress = Math.min(elapsed * 100, 100);
      if (progressRefs.current[activeIndex])
        progressRefs.current[activeIndex].style.width = progress + "%";
      if (progress >= 100) {
        clearInterval(interval);
        setActiveIndex((prev) => (prev < reels.length - 1 ? prev + 1 : prev));
      }
    }, 100);

    return () => clearInterval(interval);
  }, [activeIndex, reels]);

  // Swipe navigation
  const handleTouchStart = (e) => (startY.current = e.touches[0].clientY);
  const handleTouchEnd = (e) => {
    const deltaY = e.changedTouches[0].clientY - startY.current;
    if (deltaY < -50 && activeIndex < reels.length - 1) setActiveIndex(activeIndex + 1);
    if (deltaY > 50 && activeIndex > 0) setActiveIndex(activeIndex - 1);
  };

  const handleDoubleTap = (reel) => {
    const now = Date.now();
    if (now - lastTap < 300) {
      handleLike(reel);
      setShowHeart(reel.id);
      setTimeout(() => setShowHeart(null), 800);
    }
    setLastTap(now);
  };

  // Actions
  const handleLike = async (reel) => {
    if (!currentUserData) return alert("Login to like");
    const reelRef = doc(db, "reels", reel.id);
    if (reel.likes?.includes(currentUserData.uid)) {
      await updateDoc(reelRef, { likes: arrayRemove(currentUserData.uid) });
    } else {
      await updateDoc(reelRef, { likes: arrayUnion(currentUserData.uid) });
    }
  };

  const handleMute = async (reel) => {
    const reelRef = doc(db, "reels", reel.id);
    await updateDoc(reelRef, { muted: !reel.muted });
  };

  const handleFollow = async (reel) => {
    if (!currentUserData) return alert("Login to follow");
    const userRef = doc(db, "users", reel.userId);
    const currentUserRef = doc(db, "users", currentUserData.uid);

    if (reel.followedBy?.includes(currentUserData.uid)) {
      await updateDoc(userRef, { followers: arrayRemove(currentUserData.uid) });
      await updateDoc(currentUserRef, { following: arrayRemove(reel.userId) });
    } else {
      await updateDoc(userRef, { followers: arrayUnion(currentUserData.uid) });
      await updateDoc(currentUserRef, { following: arrayUnion(reel.userId) });
    }
  };

  const handleSave = async (reel) => {
    if (!currentUserData) return alert("Login to save");
    const reelRef = doc(db, "reels", reel.id);
    if (reel.savedBy?.includes(currentUserData.uid)) {
      await updateDoc(reelRef, { savedBy: arrayRemove(currentUserData.uid) });
    } else {
      await updateDoc(reelRef, { savedBy: arrayUnion(currentUserData.uid) });
    }
  };

  const handleAddComment = async (reel) => {
    if (!currentUserData) return alert("Login to comment");
    const text = commentText[reel.id];
    if (!text) return;
    const reelRef = doc(db, "reels", reel.id);
    await updateDoc(reelRef, { comments: arrayUnion({ user: currentUserData.username, text }) });
    setCommentText({ ...commentText, [reel.id]: "" });
  };

  return (
    <div
      ref={containerRef}
      className="reels-container"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Progress bars */}
      <div className="reel-progress-container">
        {reels.map((_, i) => (
          <div key={i} className="reel-progress-bar">
            <div
              ref={(el) => (progressRefs.current[i] = el)}
              className="reel-progress-fill"
              style={{ width: i < activeIndex ? "100%" : 0 }}
            />
          </div>
        ))}
      </div>

      {reels.map((reel, i) => (
        <div key={reel.id} className="reel" style={{ top: `${(i - activeIndex) * 100}vh` }}>
          <video
            ref={(el) => (videoRefs.current[i] = el)}
            src={reel.video}
            loop
            muted={reel.muted}
            className="reel-video"
            onClick={() => handleDoubleTap(reel)}
          />

          {showHeart === reel.id && <FaHeart className="heartAnimation" />}

          {/* Right-side actions */}
          <div className="reel-actions">
            <button onClick={() => handleLike(reel)} className="reel-action-btn">
              <FaHeart
                color={reel.likes?.includes(currentUserData?.uid) ? "red" : "white"}
                size={28}
              />
              <p>{reel.likes?.length || 0}</p>
            </button>
            <button className="reel-action-btn">
              <FaComment color="white" size={28} />
              <p>{reel.comments?.length || 0}</p>
            </button>
            <button onClick={() => handleSave(reel)} className="reel-action-btn">
              <FaBookmark
                color={reel.savedBy?.includes(currentUserData?.uid) ? "yellow" : "white"}
                size={28}
              />
            </button>
            <button className="reel-action-btn">
              <FaShare color="white" size={28} />
            </button>
            <button onClick={() => handleMute(reel)} className="reel-action-btn">
              {reel.muted ? <FaVolumeMute color="white" size={28} /> : <FaVolumeUp color="white" size={28} />}
            </button>
            <button onClick={() => handleFollow(reel)} className="reel-action-btn">
              {reel.followedBy?.includes(currentUserData?.uid) ? "Following" : <FaUserPlus color="white" size={28} />}
            </button>
          </div>

          {/* Bottom overlay */}
          <div className="reel-overlay">
            <div className="reel-user-row">
              <img src={reel.profilePic || "https://via.placeholder.com/40"} alt={`${reel.user}'s profile`} />
              <h3>@{reel.user}</h3>
            </div>
            <p>{reel.caption}</p>
            <p className="reel-song">🎵 {reel.song}</p>
            <p className="reel-views">{reel.views || 0} views</p>

            <div className="reel-comment-box">
              <input
                type="text"
                placeholder="Add a comment..."
                value={commentText[reel.id] || ""}
                onChange={(e) => setCommentText({ ...commentText, [reel.id]: e.target.value })}
              />
              <button onClick={() => handleAddComment(reel)}>Post</button>
            </div>

            {reel.comments?.map((c, idx) => (
              <p key={idx}>
                <strong>{c.user}:</strong> {c.text}
              </p>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default Reels;