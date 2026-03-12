// src/Components/UploadPost.js
import React, { useState } from "react";
import { storage, db } from "../Firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

function UploadPost({ currentUserData }) {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!image) return alert("Please select an image");
    if (!currentUserData) return alert("You must be logged in");

    try {
      setLoading(true);

      // Generate unique image name
      const imageName = Date.now() + "_" + image.name;
      const imageRef = ref(storage, "posts/" + imageName);

      // Upload image to Firebase Storage
      await uploadBytes(imageRef, image);

      // Get downloadable URL
      const url = await getDownloadURL(imageRef);

      // Save post in Firestore
      await addDoc(collection(db, "posts"), {
        caption: caption,
        imageUrl: url,
        userId: currentUserData.uid,
        username: currentUserData.username, // username from signup
        userEmail: currentUserData.email,
        likes: [],
        comments: [],
        createdAt: serverTimestamp(),
      });

      alert("Post uploaded successfully!");
      setImage(null);
      setPreview(null);
      setCaption("");
    } catch (error) {
      console.error(error);
      alert("Error uploading post");
    }

    setLoading(false);
  };

  return (
    <div style={styles.container}>
      <h2>Create Post</h2>
      <form onSubmit={handleUpload} style={styles.form}>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />

        {preview && (
          <img src={preview} alt="preview" style={styles.preview} />
        )}

        <input
          type="text"
          placeholder="Write a caption..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          style={styles.input}
        />

        <button type="submit" style={styles.button}>
          {loading ? "Uploading..." : "Upload Post"}
        </button>
      </form>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "400px",
    margin: "50px auto",
    textAlign: "center",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },
  preview: {
    width: "100%",
    borderRadius: "10px",
  },
  input: {
    padding: "10px",
    borderRadius: "5px",
    border: "1px solid #ccc",
  },
  button: {
    padding: "10px",
    border: "none",
    borderRadius: "5px",
    background: "black",
    color: "white",
    cursor: "pointer",
  },
};

export default UploadPost;