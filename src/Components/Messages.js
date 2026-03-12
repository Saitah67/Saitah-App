// src/Components/Messages.js
import React, { useState, useEffect } from "react";
import { auth, db } from "../Firebase";
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  serverTimestamp,
  doc,
  orderBy
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";

function Messages() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState("");
  const navigate = useNavigate();
  const currentUser = auth.currentUser;

  // Fetch all users except current user
  useEffect(() => {
    const usersRef = collection(db, "users");
    const q = query(usersRef);
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const allUsers = snapshot.docs
        .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
        .filter((u) => u.id !== currentUser.uid);
      setUsers(allUsers);
    });
    return () => unsubscribe();
  }, [currentUser]);

  // Fetch messages for selected conversation
  useEffect(() => {
    if (!selectedUser) return;

    const chatId =
      currentUser.uid > selectedUser.id
        ? `${currentUser.uid}_${selectedUser.id}`
        : `${selectedUser.id}_${currentUser.uid}`;

    const messagesRef = collection(db, "chats", chatId, "messages");
    const q = query(messagesRef, orderBy("createdAt", "asc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((doc) => doc.data());
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, [selectedUser, currentUser]);

  const handleSend = async () => {
    if (!newMsg.trim() || !selectedUser) return;

    const chatId =
      currentUser.uid > selectedUser.id
        ? `${currentUser.uid}_${selectedUser.id}`
        : `${selectedUser.id}_${currentUser.uid}`;

    const messagesRef = collection(db, "chats", chatId, "messages");

    await addDoc(messagesRef, {
      text: newMsg,
      senderId: currentUser.uid,
      receiverId: selectedUser.id,
      createdAt: serverTimestamp(),
    });

    setNewMsg("");
  };

  return (
    <div style={styles.container}>
      <div style={styles.usersList}>
        <h3>Users</h3>
        {users.map((u) => (
          <div
            key={u.id}
            style={{
              padding: "10px",
              cursor: "pointer",
              backgroundColor: selectedUser?.id === u.id ? "#ddd" : "#fff",
            }}
            onClick={() => setSelectedUser(u)}
          >
            {u.username}
          </div>
        ))}
      </div>

      <div style={styles.chatBox}>
        {selectedUser ? (
          <>
            <h4>Chat with {selectedUser.username}</h4>
            <div style={styles.messages}>
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  style={{
                    alignSelf: m.senderId === currentUser.uid ? "flex-end" : "flex-start",
                    backgroundColor: m.senderId === currentUser.uid ? "#111" : "#eee",
                    color: m.senderId === currentUser.uid ? "#fff" : "#000",
                    padding: "8px 12px",
                    borderRadius: "12px",
                    margin: "5px 0",
                    maxWidth: "70%",
                  }}
                >
                  {m.text}
                </div>
              ))}
            </div>

            <div style={styles.inputRow}>
              <input
                type="text"
                placeholder="Type a message..."
                value={newMsg}
                onChange={(e) => setNewMsg(e.target.value)}
                style={styles.input}
              />
              <button onClick={handleSend} style={styles.sendBtn}>
                Send
              </button>
            </div>
          </>
        ) : (
          <p>Select a user to start chatting</p>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    height: "80vh",
    margin: "20px",
    border: "1px solid #ccc",
    borderRadius: "10px",
    overflow: "hidden",
  },
  usersList: {
    width: "30%",
    borderRight: "1px solid #ccc",
    overflowY: "auto",
  },
  chatBox: {
    width: "70%",
    display: "flex",
    flexDirection: "column",
    padding: "10px",
  },
  messages: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflowY: "auto",
    padding: "10px 0",
  },
  inputRow: {
    display: "flex",
    gap: "10px",
  },
  input: {
    flex: 1,
    padding: "10px",
    borderRadius: "5px",
    border: "1px solid #ccc",
  },
  sendBtn: {
    padding: "10px 15px",
    borderRadius: "5px",
    border: "none",
    backgroundColor: "#111",
    color: "#fff",
    cursor: "pointer",
  },
};

export default Messages;