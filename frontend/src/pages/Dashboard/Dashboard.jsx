import { useEffect, useRef, useState } from "react";
import Navbar from "../../components/Navbar";
import ProfileSection from "../../components/ProfileSection";
import Sidebar from "../../components/Sidebar";
import ChatWindow from "../../components/ChatWindow";
import NewChatModal from "../../components/NewChatModal";
import io from "socket.io-client";

export default function Dashboard() {
    
    const [selectedChat, setSelectedChat] = useState(null);
    const [user, setUser] = useState(null);
    const [showNewChat, setShowNewChat] = useState(false);

    const socketRef = useRef(null); // 🔥 FIX

    // Load logged-in user
    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    // Initialize socket ONCE
    useEffect(() => {
        if (!user || socketRef.current) return;

        socketRef.current = io("http://localhost:3000", {
            transports: ["websocket"],
            withCredentials: true,
        });

        socketRef.current.emit("setup", user);

        socketRef.current.on("connect", () => {
            console.log("🟢 Socket connected:", socketRef.current.id);
        });

        socketRef.current.on("disconnect", () => {
            console.log("🔴 Socket disconnected");
        });

        socketRef.current.on("connect_error", (err) => {
            console.error("❌ Socket error:", err.message);
        });

        return () => {
            socketRef.current?.disconnect();
            socketRef.current = null;
        };
    }, [user]);


    return (
        <>
            <Navbar />

            <div style={{ display: "flex", height: "calc(100vh - 60px)" }}>
                {/* LEFT SIDEBAR */}
                <div style={{ width: 300, borderRight: "1px solid #ddd" }}>
                    <ProfileSection />

                    {/* ➕ New Chat Button */}
                    <div style={{ padding: 10 }}>
                        <button
                            onClick={() => setShowNewChat(true)}
                            style={{
                                width: "100%",
                                padding: 10,
                                borderRadius: 6,
                                border: "none",
                                background: "#25D366",
                                color: "#fff",
                                cursor: "pointer",
                            }}
                        >
                            ➕ New Chat
                        </button>
                    </div>

                    <Sidebar onSelectChat={setSelectedChat}  socket={socketRef.current}/>
                </div>

                {/* RIGHT CHAT WINDOW */}
                <div style={{ flex: 1 }}>
                    {selectedChat ? (
                        <ChatWindow chat={selectedChat} socket={socketRef.current} />
                    ) : (
                        <div
                            style={{
                                height: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "#888",
                                fontSize: 18,
                            }}
                        >
                            Select a chat to start messaging
                        </div>
                    )}
                </div>
            </div>

            {/* 🟢 NEW CHAT MODAL */}
            {showNewChat && (
                <NewChatModal
                    onClose={() => setShowNewChat(false)}
                    onChatCreated={(chat) => {
                        setSelectedChat(chat);
                        setShowNewChat(false);
                    }}
                />
            )}
        </>
    );
}
