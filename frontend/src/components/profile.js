import React, { useState, useEffect } from 'react';
import UpdateProfileForm from './updateProfileForm';
import PersonalStats from './PersonalStats';
import ProfileHeader from './ProfileHeader';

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

  const handleEditStat = (key, value) => {
    setStats(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <div className="componentContainer profile-container">
    
     <ProfileHeader currentUser={currentUser} />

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