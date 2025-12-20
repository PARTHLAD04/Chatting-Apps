import { useEffect, useState } from 'react';
import { getAllChats } from '../api/axios';
import ChatItem from './ChatItem';

export default function ChatList({ onSelectChat, socket }) {
    const [chats, setChats] = useState([]);

    useEffect(() => {
        if (!socket) return;

        socket.off("newChat");

        socket.on("newChat", (chat) => {
            setChats((prev) => {
                if (prev.some((c) => c._id === chat._id)) return prev;
                return [chat, ...prev];
            });
        });

        return () => socket.off("newChat");
    }, [socket]);


    useEffect(() => {
        fetchChats();
    }, []);

    const fetchChats = async () => {
        try {
            const res = await getAllChats();
            setChats(res.data || []);
        } catch (error) {
            console.error("Failed to fetch chats ❌", error);
        }
    };
    const handleClick = (chat) => {
        if (typeof onSelectChat === 'function') {
            onSelectChat(chat);
        } else {
            console.error('onSelectChat is not a function ❌');
        }
    };

    return (
        <div>
            {chats.map((chat) => (
                <ChatItem
                    key={chat._id}
                    chat={chat}
                    onClick={() => handleClick(chat)}
                />
            ))}
        </div>
    );
}
