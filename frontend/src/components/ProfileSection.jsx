import { useEffect, useState } from 'react';
import { getMe } from '../api/axios';

export default function ProfileSection() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const res = await getMe();
      setUser(res.data.res);
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) return null;

  return (
    <div style={styles.container}>
      <img
        src={user.avatar || 'https://via.placeholder.com/80'}
        alt="profile"
        style={styles.avatar}
      />
      <h4>{user.name}</h4>
      <p>{user.email}</p>
    </div>
  );
}

const styles = {
  container: {
    padding: 20,
    borderBottom: '1px solid #ddd',
    textAlign: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: '50%',
  },
};
