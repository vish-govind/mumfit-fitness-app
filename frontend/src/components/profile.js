import React, { useState, useEffect } from 'react';
import axios from 'axios';
import UpdateProfileForm from './updateProfileForm';
import PersonalStats from './PersonalStats';
import ProfileHeader from './ProfileHeader';
import GenderSection from './GenderSelection';
import WomensHealthSection from './WomensHealthSection';
import ActivityLevelSelector from './ActivityLevelSelector';
import PropTypes from 'prop-types';
import { getServiceUrl } from '../utils/getServiceUrl';

const getStorageKey = (username) => `stats_${username}`;

const normalizeNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const readStoredStats = (username) => {
  const saved = localStorage.getItem(getStorageKey(username));
  if (!saved) {
    return { ...defaultStats };
  }

  try {
    const parsed = JSON.parse(saved);
    const currentStreak = normalizeNumber(parsed.currentStreak ?? parsed.streak) ?? 0;
    const longestStreak = normalizeNumber(parsed.longestStreak ?? parsed.currentStreak ?? parsed.streak) ?? 0;
    return {
      ...defaultStats,
      ...parsed,
      currentStreak,
      longestStreak,
      streak: normalizeNumber(parsed.streak ?? currentStreak) ?? currentStreak,
    };
  } catch {
    return { ...defaultStats };
  }
};

const defaultStats = {
  age: null,
  weight: null,
  height: null,
  streak: 0,
  currentStreak: 0,
  longestStreak: 0,
  gender: '',
  isPregnant: false,
  isBreastfeeding: false,
  activityLevel: 'MODERATELY_ACTIVE',
};

const Profile = ({ currentUser }) => {
  const [stats, setStats] = useState(() => {
    return readStoredStats(currentUser);
  });

  useEffect(() => {
    const fetchStreak = async () => {
      if (!currentUser) return;

      try {
        const baseUrl = getServiceUrl(5300, process.env.REACT_APP_API_URL);
        const response = await axios.get(`${baseUrl}/streak?username=${encodeURIComponent(currentUser)}`);
        if (response.data && typeof response.data.currentStreak === 'number') {
          setStats((prev) => ({
            ...prev,
            currentStreak: Math.max(Number(prev.currentStreak) || 0, response.data.currentStreak),
            longestStreak: Math.max(
              Number(prev.longestStreak) || 0,
              Number(response.data.longestStreak) || response.data.currentStreak,
              Number(response.data.currentStreak) || 0,
            ),
            streak: Math.max(Number(prev.streak) || 0, response.data.currentStreak),
          }));
        }
      } catch {
        // Keep the stored value if the streak API is unavailable.
      }
    };

    fetchStreak();
  }, [currentUser]);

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
        streak={stats.currentStreak ?? stats.streak}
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

Profile.propTypes = {
  currentUser: PropTypes.string,
};

export default Profile;