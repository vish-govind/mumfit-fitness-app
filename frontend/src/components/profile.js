import React, { useState, useEffect } from 'react';
import UpdateProfileForm from './updateProfileForm';
import PersonalStats from './PersonalStats';
import ProfileHeader from './ProfileHeader';
import GenderSection from './GenderSelection';
import WomensHealthSection from './WomensHealthSection';
import ActivityLevelSelector from './ActivityLevelSelector';
import PropTypes from 'prop-types';
import { getProfile } from '../api';

const defaultStats = {
  age: null,
  weight: null,
  height: null,
  streak: 0,
  currentStreak: 0,
  bestStreak: 0,
  gender: '',
  isPregnant: false,
  isBreastfeeding: false,
  activityLevel: 'MODERATELY_ACTIVE',
};

const Profile = ({ currentUser }) => {
  const [stats, setStats] = useState(defaultStats);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const profile = await getProfile();
        setStats((prev) => ({
          ...prev,
          age: profile.age ?? null,
          weight: profile.weight ?? null,
          height: profile.height ?? null,
          currentStreak: Number(profile.currentStreak) || 0,
          bestStreak: Number(profile.bestStreak) || 0,
          streak: Number(profile.currentStreak) || 0,
        }));
      } catch (error) {
        console.error('Failed to load profile', error);
      }
    };

    fetchProfile();
  }, [currentUser]);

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
        bestStreak={stats.bestStreak}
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