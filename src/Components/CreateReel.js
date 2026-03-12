import React, { useState } from "react";
// Removed unused imports: auth, db, storage

function CreateReel() {
  const [video, setVideo] = useState(null);

  const handleVideoChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setVideo(e.target.files[0]);
    }
  };

  const handleUpload = () => {
    // Upload functionality here (can use storage if needed)
    if (video) {
      alert(`Ready to upload: ${video.name}`);
    } else {
      alert("Please select a video first.");
    }
  };

  return (
    <div style={styles.container}>
      <h2>Create Reel</h2>
      <input type="file" accept="video/*" onChange={handleVideoChange} />
      {video && <p>Selected video: {video.name}</p>}
      <button onClick={handleUpload} style={styles.button}>
        Upload Reel
      </button>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "400px",
    margin: "50px auto",
    textAlign: "center",
    padding: "20px",
    border: "1px solid #ddd",
    borderRadius: "10px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
  },
  button: {
    marginTop: "15px",
    padding: "10px",
    fontSize: "16px",
    borderRadius: "5px",
    border: "none",
    background: "#111",
    color: "white",
    cursor: "pointer",
  },
};

export default CreateReel;