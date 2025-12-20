import { useState, useEffect, useRef } from "react";
import { getMessages, sendMessageAPI } from "../api/axios";

export default function ChatWindow({ chat, socket }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef(null);

  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  const otherUser = !chat?.isGroupChat
    ? chat?.users?.find((u) => u._id !== currentUser._id)
    : null;

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Fetch messages + join room
  useEffect(() => {
    if (!chat?._id || !socket) return;

    const fetchMessages = async () => {
      try {
        const res = await getMessages(chat._id);
        setMessages(res.data || []);
      } catch (err) {
        console.error("Error fetching messages:", err);
      }
    };

    fetchMessages();
    socket.emit("join chat", chat._id);

    return () => {
      socket.emit("leave chat", chat._id);
    };
  }, [chat, socket]);

  // Listen for messages
  useEffect(() => {
    if (!socket || !chat?._id) return;

    socket.off("messageReceived");

    socket.on("messageReceived", (msg) => {
      if (
        msg.chat?._id === chat._id &&
        msg.sender?._id !== currentUser._id
      ) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    return () => socket.off("messageReceived");
  }, [chat, socket, currentUser._id]);

  // Send message
  const handleSend = async () => {
    if (!newMessage.trim()) return;

    try {
      const res = await sendMessageAPI(chat._id, newMessage);

      setMessages((prev) => [...prev, res.data]);
      socket.emit("new message", res.data);

      setNewMessage("");
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Header */}
      <div style={{ height: 60, borderBottom: "1px solid #ddd", padding: 15 }}>
        {chat.isGroupChat ? chat.chatName : otherUser?.name || "Chat"}
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: 15 }}>
        {messages.length === 0 && <p>No messages yet</p>}

        {messages.map((msg) => (
          <div
            key={msg._id}
            style={{
              marginBottom: 10,
              textAlign:
                msg.sender._id === currentUser._id ? "right" : "left",
            }}
          >
            <b>{msg.sender.name}:</b> {msg.content}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={{ display: "flex", padding: 10, borderTop: "1px solid #ddd" }}>
        <input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Type a message..."
          style={{ flex: 1, padding: 10 }}
        />
        <button onClick={handleSend} style={{ marginLeft: 10 }}>
          Send
        </button>
      </div>
    </div>
  );
}
