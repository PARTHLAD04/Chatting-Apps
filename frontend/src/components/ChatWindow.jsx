import { useState, useEffect, useRef } from "react";
import { getMessages, sendMessageAPI } from "../api/axios";

export default function ChatWindow({ chat, socket }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  const otherUser = !chat?.isGroupChat
    ? chat?.users?.find((u) => u._id !== currentUser._id)
    : null;

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input on load
  useEffect(() => {
    inputRef.current?.focus();
  }, [chat]);

  // Fetch messages + join room
  useEffect(() => {
    if (!chat?._id || !socket) return;

    const fetchMessages = async () => {
      setIsLoading(true);
      try {
        const res = await getMessages(chat._id);
        setMessages(res.data || []);
      } catch (err) {
        console.error("Error fetching messages:", err);
      } finally {
        setIsLoading(false);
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

    const handleMessageReceived = (msg) => {
      if (msg.chat?._id === chat._id && msg.sender?._id !== currentUser._id) {
        setMessages((prev) => [...prev, msg]);
        // Play notification sound
        playNotificationSound();
      }
    };

    const handleTypingStart = () => {
      setIsTyping(true);
    };

    const handleTypingStop = () => {
      setIsTyping(false);
    };

    socket.off("messageReceived", handleMessageReceived);
    socket.off("typingStart", handleTypingStart);
    socket.off("typingStop", handleTypingStop);

    socket.on("messageReceived", handleMessageReceived);
    socket.on("typingStart", handleTypingStart);
    socket.on("typingStop", handleTypingStop);

    return () => {
      socket.off("messageReceived", handleMessageReceived);
      socket.off("typingStart", handleTypingStart);
      socket.off("typingStop", handleTypingStop);
    };
  }, [chat, socket, currentUser._id]);

  // Typing indicator
  useEffect(() => {
    if (!socket || !newMessage.trim()) return;

    const typingTimeout = setTimeout(() => {
      socket.emit("typing", { chatId: chat._id, userId: currentUser._id });
    }, 500);

    return () => {
      clearTimeout(typingTimeout);
      socket.emit("stop typing", { chatId: chat._id, userId: currentUser._id });
    };
  }, [newMessage, socket, chat, currentUser._id]);

  // Play notification sound
  const playNotificationSound = () => {
    try {
      const audio = new Audio("https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3");
      audio.volume = 0.3;
      audio.play();
    } catch (err) {
      console.log("Audio playback error:", err);
    }
  };

  // Format message time
  const formatMessageTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // Get initials for avatar
  const getInitials = (name) => {
    return name
      .split(" ")
      .map(word => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Get avatar color
  const getAvatarColor = (name) => {
    const colors = [
      "bg-gradient-to-br from-blue-500 to-blue-600",
      "bg-gradient-to-br from-green-500 to-green-600",
      "bg-gradient-to-br from-purple-500 to-purple-600",
      "bg-gradient-to-br from-pink-500 to-pink-600",
      "bg-gradient-to-br from-orange-500 to-orange-600",
      "bg-gradient-to-br from-teal-500 to-teal-600",
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  // Send message
  const handleSend = async () => {
    if (!newMessage.trim() || isSending) return;

    setIsSending(true);
    try {
      const res = await sendMessageAPI(chat._id, newMessage);
      setMessages((prev) => [...prev, res.data]);
      socket.emit("new message", res.data);
      setNewMessage("");
      inputRef.current?.focus();
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setIsSending(false);
    }
  };

  // Handle Enter key
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Handle attachment click
  const handleAttachment = () => {
    // This would trigger file input in a real app
    console.log("Attachment clicked");
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-gray-50 to-white">
      {/* Chat Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200 shadow-sm">
        <div className="flex items-center space-x-4">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${getAvatarColor(otherUser?.name || chat.chatName)}`}>
            {getInitials(otherUser?.name || chat.chatName)}
          </div>
          <div>
            <h2 className="font-bold text-gray-800 text-lg">
              {chat.isGroupChat ? chat.chatName : otherUser?.name || "Chat"}
            </h2>
            <div className="flex items-center space-x-2">
              {isTyping ? (
                <div className="flex items-center space-x-1">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></div>
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: "0.2s" }}></div>
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: "0.4s" }}></div>
                  <span className="text-xs text-blue-600 font-medium">typing...</span>
                </div>
              ) : (
                <span className="text-sm text-gray-500">Online • {chat.isGroupChat ? `${chat.users?.length || 0} members` : "Active now"}</span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors duration-200">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          </button>
          <button className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors duration-200">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
          <button className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors duration-200">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-4 bg-gradient-to-b from-gray-50/50 to-white">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600 font-medium">Loading messages...</p>
            </div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No messages yet</h3>
            <p className="text-gray-600 max-w-md">
              Start the conversation by sending your first message. Say hello! 👋
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Date separator */}
            <div className="text-center">
              <span className="px-4 py-1 bg-gray-200 text-gray-700 text-sm font-medium rounded-full">
                Today
              </span>
            </div>

            {/* Messages */}
            {messages.map((msg, index) => {
              const isCurrentUser = msg.sender._id === currentUser._id;
              const showAvatar = !isCurrentUser && (index === 0 || messages[index - 1]?.sender._id !== msg.sender._id);
              const showTime = index === messages.length - 1 || 
                messages[index + 1]?.sender._id !== msg.sender._id ||
                new Date(messages[index + 1]?.createdAt) - new Date(msg.createdAt) > 5 * 60 * 1000;

              return (
                <div
                  key={msg._id}
                  className={`flex items-end space-x-2 ${isCurrentUser ? "justify-end" : ""}`}
                >
                  {/* Sender Avatar (only for others) */}
                  {!isCurrentUser && showAvatar && (
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${getAvatarColor(msg.sender.name)}`}>
                      {getInitials(msg.sender.name)}
                    </div>
                  )}
                  
                  {!isCurrentUser && !showAvatar && <div className="w-8"></div>}
                  
                  {/* Message Bubble */}
                  <div className={`max-w-[70%] ${isCurrentUser ? "flex flex-col items-end" : ""}`}>
                    {!isCurrentUser && showAvatar && (
                      <span className="text-xs text-gray-600 font-medium mb-1 ml-1">
                        {msg.sender.name}
                      </span>
                    )}
                    
                    <div
                      className={`px-4 py-3 rounded-2xl shadow-sm ${isCurrentUser
                          ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-tr-none"
                          : "bg-white text-gray-800 border border-gray-200 rounded-tl-none"
                        }`}
                    >
                      <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                      
                      {showTime && (
                        <div className={`flex items-center justify-end mt-1 ${isCurrentUser ? "text-blue-100" : "text-gray-500"}`}>
                          <span className="text-xs">
                            {formatMessageTime(msg.createdAt)}
                          </span>
                          {isCurrentUser && (
                            <svg className="w-4 h-4 ml-1" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            
            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-end space-x-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${getAvatarColor(otherUser?.name || "User")}`}>
                  {getInitials(otherUser?.name || "User")}
                </div>
                <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-none px-4 py-3">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} className="h-4" />
          </div>
        )}
      </div>

      {/* Message Input */}
      <div className="px-6 py-4 bg-white border-t border-gray-200 shadow-sm">
        <div className="flex items-center space-x-3">
          {/* Attachment Button */}
          <button
            onClick={handleAttachment}
            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors duration-200"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
          </button>

          {/* Emoji Button */}
          <button className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors duration-200">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>

          {/* Message Input */}
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              rows="1"
              className="w-full px-4 py-3 bg-gray-100 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none overflow-hidden max-h-32"
              style={{ minHeight: "48px" }}
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
              {/* Voice Message Button */}
              <button className="p-1 text-gray-500 hover:text-blue-600 transition-colors duration-200">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>

          {/* Send Button */}
          <button
            onClick={handleSend}
            disabled={!newMessage.trim() || isSending}
            className={`p-3 rounded-full transition-all duration-200 flex items-center justify-center ${newMessage.trim() && !isSending
                ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-md hover:shadow-lg"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
          >
            {isSending ? (
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            )}
          </button>
        </div>

        {/* Input Helper */}
        <div className="mt-2 text-xs text-gray-500 text-center">
          Press Enter to send • Shift+Enter for new line
        </div>
      </div>
    </div>
  );
}