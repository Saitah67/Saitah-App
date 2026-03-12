// src/Components/Post.js
import React, { useState, useEffect } from "react";
import { db } from "../Firebase";
import { doc, updateDoc, arrayUnion, arrayRemove, onSnapshot } from "firebase/firestore";
import { FaHeart } from "react-icons/fa";
import "../App.css"; // Ensure CSS is imported

function Post({ postId, currentUserData }) {
  const [post, setPost] = useState(null);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [comment, setComment] = useState("");
  const [showHeart, setShowHeart] = useState(false);
  const [lastTap, setLastTap] = useState(0);

  useEffect(() => {
    if (!postId) return;

    const postRef = doc(db, "posts", postId);

    const unsubscribe = onSnapshot(postRef, (snapshot) => {
      const data = snapshot.data();
      if (!data) return;

      setPost(data);
      setLikesCount(data.likes?.length || 0);
      setLiked(data.likes?.includes(currentUserData?.uid));
    });

    return () => unsubscribe();
  }, [postId, currentUserData]);

  if (!post) return <p>Loading post...</p>;

  const handleLike = async () => {
    if (!currentUserData) return alert("You must login to like");

    const postRef = doc(db, "posts", postId);

    try {
      if (liked) {
        await updateDoc(postRef, {
          likes: arrayRemove(currentUserData.uid),
        });
        setLiked(false);
        setLikesCount((prev) => prev - 1);
      } else {
        await updateDoc(postRef, {
          likes: arrayUnion(currentUserData.uid),
        });
        setLiked(true);
        setLikesCount((prev) => prev + 1);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDoubleTap = async () => {
    const now = new Date().getTime();
    if (now - lastTap < 300) {
      await handleLike();
      setShowHeart(true);
      setTimeout(() => setShowHeart(false), 800);
    }
    setLastTap(now);
  };

  const handleComment = async () => {
    if (!currentUserData) return alert("You must login to comment");
    if (!comment.trim()) return;

    const postRef = doc(db, "posts", postId);

    try {
      await updateDoc(postRef, {
        comments: arrayUnion({ user: currentUserData.username, text: comment }),
      });
      setComment("");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="post">
      <h4
        className="post-username"
        onClick={() => post.userId && window.location.assign(`/profile/${post.userId}`)}
      >
        {post.username || "User"}
      </h4>

      <div className="post-media" onClick={handleDoubleTap}>
        <img
          src={post.imageUrl || post.media}
          alt={`${post.username}'s post`}
          className="post-image"
        />
        {showHeart && <FaHeart className="heartAnimation" />}
      </div>

      <div className="post-actions">
        <button onClick={handleLike} className="likeBtn">
          {liked ? "❤️" : "🤍"}
        </button>
        <p>{likesCount} likes</p>
      </div>

      <p className="post-caption">{post.caption}</p>

      <div className="post-comments">
        {post.comments?.map((c, idx) => (
          <p key={idx}>
            <strong>{c.user}:</strong> {c.text}
          </p>
        ))}
      </div>

      <div className="comment-box">
        <input
          type="text"
          placeholder="Write a comment..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="comment-input"
        />
        <button onClick={handleComment} className="comment-button">
          Post
        </button>
      </div>
    </div>
  );
}

export default Post;