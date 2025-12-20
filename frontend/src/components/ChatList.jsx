import { useEffect, useState, useRef } from 'react';
import { getAllChats } from '../api/axios';
import ChatItem from './ChatItem';

export default function ChatList({ onSelectChat, socket, activeChatId = null }) {
    const [chats, setChats] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all'); // all, unread, groups
    const chatListRef = useRef(null);

    // Filter chats based on search term and filter type
    const filteredChats = chats.filter(chat => {
        const storedUser = localStorage.getItem("user");
        const loggedInUser = storedUser ? JSON.parse(storedUser) : null;
        const otherUser = !chat?.isGroupChat
            ? chat?.users?.find((u) => u._id !== loggedInUser?._id)
            : null;
        const chatName = otherUser?.name || "Unknown";
        
        // Search filter
        const matchesSearch = searchTerm === '' || 
            chatName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            chat?.latestMessage?.content?.toLowerCase().includes(searchTerm.toLowerCase());
        
        // Type filter
        let matchesType = true;
        if (filterType === 'unread') {
            matchesType = chat.unreadCount > 0;
        } else if (filterType === 'groups') {
            matchesType = chat.isGroupChat;
        }
        
        return matchesSearch && matchesType;
    });

    // Socket handling for new chats
    useEffect(() => {
        if (!socket) return;

        const handleNewChat = (chat) => {
            setChats((prev) => {
                if (prev.some((c) => c._id === chat._id)) return prev;
                return [chat, ...prev];
            });
        };

        const handleMessageUpdate = (message) => {
            setChats(prev => prev.map(chat => {
                if (chat._id === message.chat._id) {
                    return {
                        ...chat,
                        latestMessage: message,
                        updatedAt: new Date().toISOString()
                    };
                }
                return chat;
            }).sort((a, b) => {
                const timeA = new Date(a.updatedAt || a.latestMessage?.createdAt || 0);
                const timeB = new Date(b.updatedAt || b.latestMessage?.createdAt || 0);
                return timeB - timeA;
            }));
        };

        socket.on("newChat", handleNewChat);
        socket.on("newMessage", handleMessageUpdate);
        socket.on("messageRead", handleMessageUpdate);

        return () => {
            socket.off("newChat", handleNewChat);
            socket.off("newMessage", handleMessageUpdate);
            socket.off("messageRead", handleMessageUpdate);
        };
    }, [socket]);

    // Fetch initial chats
    useEffect(() => {
        fetchChats();
    }, []);

    const fetchChats = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const res = await getAllChats();
            const sortedChats = (res.data || []).sort((a, b) => {
                const timeA = new Date(a.updatedAt || a.latestMessage?.createdAt || 0);
                const timeB = new Date(b.updatedAt || b.latestMessage?.createdAt || 0);
                return timeB - timeA;
            });
            setChats(sortedChats);
        } catch (error) {
            console.error("Failed to fetch chats ❌", error);
            setError('Failed to load conversations. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleClick = (chat) => {
        if (typeof onSelectChat === 'function') {
            onSelectChat(chat);
        } else {
            console.error('onSelectChat is not a function ❌');
        }
    };

    const clearSearch = () => {
        setSearchTerm('');
        setFilterType('all');
    };

    return (
        <div className="flex flex-col h-full">
            {/* Search and Filter Header */}
            <div className="p-4 border-b border-gray-200 bg-white">
                <div className="relative mb-3">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="block w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all duration-200"
                        placeholder="Search conversations..."
                    />
                    {searchTerm && (
                        <button
                            onClick={clearSearch}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        >
                            <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    )}
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center justify-between">
                    <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
                        {['all', 'unread', 'groups'].map((type) => (
                            <button
                                key={type}
                                onClick={() => setFilterType(type)}
                                className={`
                                    px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200
                                    ${filterType === type 
                                        ? 'bg-white text-blue-600 shadow-sm' 
                                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                    }
                                `}
                            >
                                {type === 'all' && 'All'}
                                {type === 'unread' && (
                                    <span className="flex items-center">
                                        Unread
                                        {chats.filter(c => c.unreadCount > 0).length > 0 && (
                                            <span className="ml-1.5 px-1.5 py-0.5 text-xs bg-blue-600 text-white rounded-full min-w-[20px] flex items-center justify-center">
                                                {chats.filter(c => c.unreadCount > 0).length}
                                            </span>
                                        )}
                                    </span>
                                )}
                                {type === 'groups' && 'Groups'}
                            </button>
                        ))}
                    </div>
                    
                    <button
                        onClick={fetchChats}
                        disabled={isLoading}
                        className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200 disabled:opacity-50"
                        title="Refresh chats"
                    >
                        <svg 
                            className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} 
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Chat List Container */}
            <div ref={chatListRef} className="flex-1 overflow-y-auto">
                {isLoading ? (
                    // Loading State
                    <div className="p-8 flex flex-col items-center justify-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                        <p className="text-gray-600 font-medium">Loading conversations...</p>
                        <p className="text-gray-400 text-sm mt-1">Please wait a moment</p>
                    </div>
                ) : error ? (
                    // Error State
                    <div className="p-6 flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                            <svg className="w-8 h-8 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <p className="text-gray-800 font-medium mb-2">{error}</p>
                        <button
                            onClick={fetchChats}
                            className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium"
                        >
                            Try Again
                        </button>
                    </div>
                ) : filteredChats.length === 0 ? (
                    // Empty State
                    <div className="p-8 flex flex-col items-center justify-center text-center">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                        </div>
                        {searchTerm || filterType !== 'all' ? (
                            <>
                                <p className="text-gray-800 font-medium mb-2">No conversations found</p>
                                <p className="text-gray-600 text-sm mb-4">
                                    Try changing your search or filter criteria
                                </p>
                                <button
                                    onClick={clearSearch}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium"
                                >
                                    Clear Search
                                </button>
                            </>
                        ) : (
                            <>
                                <p className="text-gray-800 font-medium mb-2">No conversations yet</p>
                                <p className="text-gray-600 text-sm">
                                    Start a new conversation to begin chatting
                                </p>
                            </>
                        )}
                    </div>
                ) : (
                    // Chat Items List
                    <div className="divide-y divide-gray-100">
                        {filteredChats.map((chat) => (
                            <ChatItem
                                key={chat._id}
                                chat={chat}
                                onClick={() => handleClick(chat)}
                                isActive={activeChatId === chat._id}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Stats Footer */}
            {!isLoading && !error && filteredChats.length > 0 && (
                <div className="p-3 border-t border-gray-200 bg-gray-50">
                    <div className="flex items-center justify-between text-xs text-gray-500">
                        <span className="font-medium">
                            {filteredChats.length} {filteredChats.length === 1 ? 'conversation' : 'conversations'}
                            {searchTerm && ` matching "${searchTerm}"`}
                        </span>
                        <span className="flex items-center">
                            <div className="w-2 h-2 bg-green-500 rounded-full mr-1.5"></div>
                            Online
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}