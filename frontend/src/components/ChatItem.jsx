export default function ChatItem({ chat, onClick }) {
    const storedUser = localStorage.getItem("user");
    const loggedInUser = storedUser ? JSON.parse(storedUser) : null;

    // For one-to-one chat
    const otherUser = !chat?.isGroupChat
        ? chat?.users?.find(
            (u) => u._id !== loggedInUser?._id
        )
        : null;

    const chatName = otherUser?.name || "Unknown";

    return (
        <div style={styles.container} onClick={onClick}>
            <div style={styles.avatar}></div>

            <div>
                <b>{chatName}</b>
                <p style={{ fontSize: 13, color: "#666" }}>
                    {chat?.latestMessage?.content || "No messages yet"}
                </p>
            </div>
        </div>
    );
}

const styles = {
    container: {
        padding: 10,
        cursor: "pointer",
        borderBottom: "1px solid #eee",
        display: "flex",
        gap: 10,
        alignItems: "center",
    },
    avatar: {
        width: 40,
        height: 40,
        background: "#ddd",
        borderRadius: "50%",
    },
};
