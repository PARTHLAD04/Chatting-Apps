import { useEffect, useState } from "react";
import { getAllUsers, createChat } from "../api/axios";

export default function NewChatModal({ onClose, onChatCreated }) {
  const [users, setUsers] = useState([]);
  const loggedUser = JSON.parse(localStorage.getItem("user")) || {};

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    if (!loggedUser._id) return;
    try {
      const res = await getAllUsers();
      setUsers(res.data.filter(u => u._id !== loggedUser._id));
    } catch (err) {
      console.error("Failed to fetch users", err);
    }
  };

  const startChat = async (userId) => {
    try {
      const res = await createChat(userId);
      onChatCreated(res.data);
      onClose();
    } catch (err) {
      console.error("Failed to create chat", err);
    }
  };

  return (
    <div style={modalStyle}>
      <h3>Start New Chat</h3>

      {users.map(user => (
        <div
          key={user._id}
          style={userStyle}
          onClick={() => startChat(user._id)}
        >
          {user.name}
        </div>
      ))}

      <button onClick={onClose}>Close</button>
    </div>
  );
}

const modalStyle = {
  position: "fixed",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  backgroundColor: "#fff",
  padding: 20,
  boxShadow: "0 0 10px rgba(0,0,0,0.3)",
  zIndex: 1000,
};

const userStyle = {
  padding: 10,
  borderBottom: "1px solid #eee",
  cursor: "pointer",
};
