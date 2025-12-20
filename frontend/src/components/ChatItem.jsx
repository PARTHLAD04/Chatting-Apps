import { useState, useEffect } from "react";

export default function ChatItem({ chat, onClick, isActive = false }) {
    const storedUser = localStorage.getItem("user");
    const loggedInUser = storedUser ? JSON.parse(storedUser) : null;

    // For one-to-one chat
    const otherUser = !chat?.isGroupChat
        ? chat?.users?.find(
            (u) => u._id !== loggedInUser?._id
        )
        : null;

    const chatName = otherUser?.name || "Unknown";
    const [lastSeen, setLastSeen] = useState("just now");
    const [unreadCount, setUnreadCount] = useState(chat?.unreadCount || 0);
    const [isOnline, setIsOnline] = useState(Math.random() > 0.5); // Mock online status

    // Format timestamp for latest message
    useEffect(() => {
        if (chat?.latestMessage?.createdAt) {
            const messageTime = new Date(chat.latestMessage.createdAt);
            const now = new Date();
            const diffHours = Math.floor((now - messageTime) / (1000 * 60 * 60));
            
            if (diffHours < 1) {
                const diffMinutes = Math.floor((now - messageTime) / (1000 * 60));
                setLastSeen(diffMinutes < 1 ? "just now" : `${diffMinutes}m ago`);
            } else if (diffHours < 24) {
                setLastSeen(`${diffHours}h ago`);
            } else {
                setLastSeen(messageTime.toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric' 
                }));
            }
        }
    }, [chat]);

    // Mock unread count update
    useEffect(() => {
        setUnreadCount(chat?.unreadCount || Math.floor(Math.random() * 5));
    }, [chat]);

    // Generate avatar color based on chat name
    const getAvatarColor = (name) => {
        const colors = [
            'bg-gradient-to-br from-blue-500 to-blue-600',
            'bg-gradient-to-br from-green-500 to-green-600',
            'bg-gradient-to-br from-purple-500 to-purple-600',
            'bg-gradient-to-br from-pink-500 to-pink-600',
            'bg-gradient-to-br from-orange-500 to-orange-600',
            'bg-gradient-to-br from-teal-500 to-teal-600',
        ];
        const index = name.charCodeAt(0) % colors.length;
        return colors[index];
    };

    // Get initials for avatar
    const getInitials = (name) => {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <div
            onClick={onClick}
            className={`
                group px-4 py-3 cursor-pointer transition-all duration-200 ease-in-out
                border-b border-gray-100 hover:bg-gray-50 active:bg-gray-100
                ${isActive 
                    ? 'bg-gradient-to-r from-blue-50 to-blue-100 border-l-4 border-l-blue-500' 
                    : 'hover:border-l-4 hover:border-l-blue-300'
                }
            `}
        >
            <div className="flex items-center gap-3">
                {/* Avatar with Status Indicator */}
                <div className="relative flex-shrink-0">
                    <div className={`
                        w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold
                        ${getAvatarColor(chatName)} shadow-sm
                    `}>
                        {getInitials(chatName)}
                    </div>
                    
                    {/* Online Status Indicator */}
                    {isOnline && !chat?.isGroupChat && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                    )}
                    
                    {/* Group Chat Indicator */}
                    {chat?.isGroupChat && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
                            </svg>
                        </div>
                    )}
                </div>

                {/* Chat Info */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                            <span className="font-semibold text-gray-800 truncate group-hover:text-gray-900">
                                {chatName}
                            </span>
                            {chat?.isGroupChat && (
                                <span className="text-xs font-medium px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded-full">
                                    Group
                                </span>
                            )}
                        </div>
                        <span className="text-xs text-gray-500 font-medium whitespace-nowrap">
                            {lastSeen}
                        </span>
                    </div>

                    {/* Message Preview */}
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-600 truncate group-hover:text-gray-700 flex-1 mr-2">
                            {chat?.latestMessage?.content ? (
                                <>
                                    <span className="font-medium text-gray-500">
                                        {chat.latestMessage.sender?._id === loggedInUser?._id 
                                            ? "You: " 
                                            : chat.latestMessage.sender?.name 
                                            ? `${chat.latestMessage.sender.name.split(' ')[0]}: ` 
                                            : ""
                                        }
                                    </span>
                                    {chat.latestMessage.content}
                                </>
                            ) : (
                                <span className="text-gray-400 italic">Start a conversation...</span>
                            )}
                        </p>
                        
                        {/* Unread Count Badge */}
                        {unreadCount > 0 && (
                            <span className="flex-shrink-0 w-5 h-5 bg-blue-600 text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
                                {unreadCount}
                            </span>
                        )}
                        
                        {/* Message Status Indicator */}
                        {chat?.latestMessage && chat.latestMessage.sender?._id === loggedInUser?._id && (
                            <svg 
                                className={`w-4 h-4 ml-1 flex-shrink-0 ${unreadCount > 0 ? 'text-blue-500' : 'text-gray-400'}`} 
                                fill="currentColor" 
                                viewBox="0 0 20 20"
                            >
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                        )}
                    </div>
                    
                    {/* Typing Indicator (Mock) */}
                    {Math.random() > 0.8 && !chat?.latestMessage && (
                        <div className="mt-1 flex items-center gap-1">
                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"></div>
                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            <span className="text-xs text-blue-600 font-medium ml-1">typing...</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}