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
    const [socketStatus, setSocketStatus] = useState("disconnected");
    const socketRef = useRef(null);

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
            setSocketStatus("connected");
        });

        socketRef.current.on("disconnect", () => {
            console.log("🔴 Socket disconnected");
            setSocketStatus("disconnected");
        });

        socketRef.current.on("connect_error", (err) => {
            console.error("❌ Socket error:", err.message);
            setSocketStatus("error");
        });

        return () => {
            socketRef.current?.disconnect();
            socketRef.current = null;
        };
    }, [user]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            <Navbar />

            {/* Socket Status Indicator */}
            <div className="absolute top-16 right-4 z-20">
                <div className={`px-3 py-1 rounded-full text-xs font-medium shadow-sm ${
                    socketStatus === "connected" 
                        ? "bg-green-100 text-green-800 border border-green-200" 
                        : socketStatus === "error" 
                        ? "bg-red-100 text-red-800 border border-red-200"
                        : "bg-yellow-100 text-yellow-800 border border-yellow-200"
                }`}>
                    {socketStatus === "connected" ? "🟢 Connected" : 
                     socketStatus === "error" ? "🔴 Connection Error" : "🟡 Connecting..."}
                </div>
            </div>

            <div className="flex h-[calc(100vh-4rem)]">
                {/* LEFT SIDEBAR */}
                <div className="w-80 bg-white border-r border-gray-200 flex flex-col shadow-lg">
                    {/* Profile Section Container */}
                    {/* <div className="p-4 border-b border-gray-100">
                        <ProfileSection />
                    </div> */}

                    {/* New Chat Button */}
                    <div className="p-4 border-b border-gray-100">
                        <button
                            onClick={() => setShowNewChat(true)}
                            className="w-full px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all duration-200 ease-in-out flex items-center justify-center group"
                        >
                            <svg 
                                className="w-5 h-5 mr-2 transition-transform group-hover:scale-110" 
                                fill="none" 
                                stroke="currentColor" 
                                viewBox="0 0 24 24"
                            >
                                <path 
                                    strokeLinecap="round" 
                                    strokeLinejoin="round" 
                                    strokeWidth="2" 
                                    d="M12 4v16m8-8H4"
                                />
                            </svg>
                            New Chat
                        </button>
                    </div>

                    {/* Chat List Header */}
                    <div className="px-4 py-3 border-b border-gray-100">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                                Recent Chats
                            </h2>
                            <span className="bg-gray-100 text-gray-600 text-xs font-medium px-2 py-1 rounded-full">
                                {selectedChat ? "Active" : "Idle"}
                            </span>
                        </div>
                    </div>

                    {/* Sidebar Chat List */}
                    <div className="flex-1 overflow-y-auto">
                        <Sidebar onSelectChat={setSelectedChat} socket={socketRef.current} />
                    </div>

                    {/* User Status Footer */}
                    <div className="p-4 border-t border-gray-100 bg-gray-50">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <div className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></div>
                                <span className="text-xs text-gray-600 font-medium">
                                    {user?.name || "User"}
                                </span>
                            </div>
                            <span className="text-xs text-gray-500">
                                Online
                            </span>
                        </div>
                    </div>
                </div>

                {/* MAIN CHAT AREA */}
                <div className="flex-1 flex flex-col">
                    {selectedChat ? (
                        <div className="flex-1">
                            <ChatWindow chat={selectedChat} socket={socketRef.current} />
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-8">
                            {/* Welcome Illustration */}
                            <div className="max-w-md text-center">
                                <div className="mb-8">
                                    <div className="w-24 h-24 mx-auto bg-gradient-to-br from-blue-100 to-blue-50 rounded-full flex items-center justify-center shadow-inner">
                                        <svg 
                                            className="w-12 h-12 text-blue-500" 
                                            fill="none" 
                                            stroke="currentColor" 
                                            viewBox="0 0 24 24"
                                        >
                                            <path 
                                                strokeLinecap="round" 
                                                strokeLinejoin="round" 
                                                strokeWidth="1.5" 
                                                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                                            />
                                        </svg>
                                    </div>
                                </div>
                                
                                <h3 className="text-2xl font-bold text-gray-800 mb-3">
                                    Welcome to Chat Hub
                                </h3>
                                <p className="text-gray-600 mb-8">
                                    Select a conversation from the sidebar to start messaging, 
                                    or create a new chat to connect with others.
                                </p>
                                
                                <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto">
                                    <button
                                        onClick={() => setShowNewChat(true)}
                                        className="px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
                                    >
                                        New Chat
                                    </button>
                                    <button
                                        onClick={() => document.querySelector('.overflow-y-auto')?.scrollTo(0, 0)}
                                        className="px-4 py-3 bg-white border border-gray-300 hover:border-gray-400 text-gray-700 font-medium rounded-lg shadow-sm hover:shadow transition-all duration-200"
                                    >
                                        Refresh List
                                    </button>
                                </div>
                                
                                {/* Quick Tips */}
                                <div className="mt-12 p-4 bg-blue-50 rounded-lg border border-blue-100">
                                    <h4 className="text-sm font-semibold text-blue-800 mb-2 flex items-center">
                                        <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                        </svg>
                                        Quick Tips
                                    </h4>
                                    <ul className="text-xs text-blue-700 text-left space-y-1">
                                        <li className="flex items-start">
                                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-400 mt-1 mr-2"></span>
                                            Click on any chat to continue conversation
                                        </li>
                                        <li className="flex items-start">
                                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-400 mt-1 mr-2"></span>
                                            Use "New Chat" to start a new conversation
                                        </li>
                                        <li className="flex items-start">
                                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-400 mt-1 mr-2"></span>
                                            Real-time updates show connection status
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* NEW CHAT MODAL */}
            {showNewChat && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="animate-fade-in">
                        <NewChatModal
                            onClose={() => setShowNewChat(false)}
                            onChatCreated={(chat) => {
                                setSelectedChat(chat);
                                setShowNewChat(false);
                            }}
                        />
                    </div>
                </div>
            )}

            {/* Add custom animations */}
            <style jsx>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }
                .animate-fade-in {
                    animation: fade-in 0.2s ease-out;
                }
            `}</style>
        </div>
    );
}