import ChatList from './ChatList';

export default function Sidebar({ onSelectChat ,socket}) {
    return (
        <div>
            <ChatList onSelectChat={onSelectChat} socket={socket} />
        </div>
    );
}
