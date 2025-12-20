import { useEffect, useState } from 'react';
import { getMe } from '../api/axios';

export default function Navbar() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchMe();
  }, []);

  const fetchMe = async () => {
    try {
      const res = await getMe();
      setUser(res.data.res);
    } catch (err) {
      console.error('Failed to load user', err);
    }
  };

  return (
    <div style={styles.navbar}>
      <h3>WhatsApp</h3>

      {user && (
        <div style={styles.profile}>
          <span>{user.name || user.email}</span>
          <img
            src={user.avatar || 'https://via.placeholder.com/40'}
            alt="profile"
            style={styles.avatar}
          />
        </div>
      )}
    </div>
  );
}

const styles = {
  navbar: {
    height: 60,
    padding: '0 20px',
    background: '#075E54',
    color: 'white',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profile: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: '50%',
  },
};
