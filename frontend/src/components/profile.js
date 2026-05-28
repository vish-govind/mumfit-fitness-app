import React, { useState, useEffect } from 'react';
import UpdateProfileForm from './updateProfileForm';
import PersonalStats from './PersonalStats';
import ProfileHeader from './ProfileHeader';
import GenderSection from './GenderSelection';
import WomensHealthSection from './WomensHealthSection';
import ActivityLevelSelector from './ActivityLevelSelector';

const getStorageKey = (username) => `stats_${username}`;

const defaultStats = {
  age: null,
  weight: null,
  height: null,
  streak: 0,
  gender: '',
  isPregnant: false,
  isBreastfeeding: false,
  activityLevel: 'MODERATELY_ACTIVE',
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

      {/* Gender Section */}
      <GenderSection
        selectedGender={stats.gender}
        onSelectGender={(gender) =>
          handleEditStat('gender', gender)
        }
      />

      {/* Women's Health Section */}
      {stats.gender === 'FEMALE' && (
        <WomensHealthSection
          isPregnant={stats.isPregnant}
          isBreastfeeding={stats.isBreastfeeding}
          onTogglePregnant={() =>
            handleEditStat('isPregnant', !stats.isPregnant)
          }
          onToggleBreastfeeding={() =>
            handleEditStat(
              'isBreastfeeding',
              !stats.isBreastfeeding
            )
          }
        />
      )}

      <ActivityLevelSelector
        selectedActivity={stats.activityLevel}
        onSelectActivity={(activity) =>
          handleEditStat('activityLevel', activity)
        }
      />

      <UpdateProfileForm currentUser={currentUser} />

    </div>
  );
};

export default Profile;