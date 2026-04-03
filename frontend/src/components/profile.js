import React, { useState, useEffect } from 'react';
import profileImg from '../img/profile-avatar.jpg';
import UpdateProfileForm from './updateProfileForm';
import PersonalStats from './PersonalStats';

const getStorageKey = (username) => `stats_${username}`;

const defaultStats = {
  age: null,
  weight: null,
  height: null,
  streak: 0,
};

const Profile = ({ currentUser }) => {
  const [stats, setStats] = useState(() => {
    const saved = localStorage.getItem(getStorageKey(currentUser));
    return saved ? JSON.parse(saved) : defaultStats;
  });

  useEffect(() => {
    localStorage.setItem(getStorageKey(currentUser), JSON.stringify(stats));
  }, [stats, currentUser]);

  const handleEditStat = (label, value) => {
    setStats(prev => ({
      ...prev,
      [label.toLowerCase()]: value,
    }));
  };

  return (
    <div className="componentContainer profile-container">
      
     <img
    src={profileImg}
    alt="User profile"
    className="profile-avatar-large"
    />

      <h2>Hi {currentUser}!!</h2>

      <hr />

      <PersonalStats
        age={stats.age}
        weight={stats.weight}
        height={stats.height}
        streak={stats.streak}
        onEditStat={handleEditStat}
      />
      <UpdateProfileForm currentUser={currentUser} />

    </div>
  );
};

export default Profile;