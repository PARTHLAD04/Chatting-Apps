import { useEffect, useState } from "react";
import { getAllUsers } from "../api/axios";

export default function UserList({ onUserSelect }) {
  const [users, setUsers] = useState([]);
  const loggedUser = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await getAllUsers();

      // ❌ Remove logged-in user from list
      const filtered = res.data.filter(
        (u) => u._id !== loggedUser._id
      );

      setUsers(filtered);
    } catch (err) {
      console.error("Failed to fetch users", err);
    }
  };

  return (
    <div>
      {users.map((user) => (
        <div
          key={user._id}
          onClick={() => onUserSelect(user)}
          style={styles.item}
        >
          <div style={styles.avatar}></div>
          <div>
            <b>{user.name}</b>
            <p style={styles.email}>{user.email}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- styles ---------- */
const styles = {
  item: {
    display: "flex",
    gap: 10,
    padding: 10,
    cursor: "pointer",
    borderBottom: "1px solid #eee",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: "50%",
    background: "#ccc",
  },
  email: {
    fontSize: 12,
    color: "#777",
  },
};
