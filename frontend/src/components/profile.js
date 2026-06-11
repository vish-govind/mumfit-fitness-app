import React, { useState, useEffect } from 'react';
import UpdateProfileForm from './updateProfileForm';
import PersonalStats from './PersonalStats';
import ProfileHeader from './ProfileHeader';
import GenderSection from './GenderSelection';
import WomensHealthSection from './WomensHealthSection';
import ActivityLevelSelector from './ActivityLevelSelector';
import PropTypes from 'prop-types';
import { getProfile, updateProfile } from '../api';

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
  activityLevel: '',
};

const defaultProfileInfo = {
  firstName: '',
  lastName: '',
  email: '',
  bio: '',
};

const Profile = ({ currentUser }) => {

  const [stats, setStats] =
    useState(defaultStats);

  const [profileInfo, setProfileInfo] =
    useState(defaultProfileInfo);

  const [saveMessage, setSaveMessage] =
    useState('');

  useEffect(() => {

    const fetchProfile = async () => {

      try {

        const profile =
          await getProfile();

        setStats(prev => ({
          ...prev,

          age:
            profile.age ?? null,

          weight:
            profile.weight ?? null,

          height:
            profile.height ?? null,

          gender:
            profile.gender ?? '',

          activityLevel:
            profile.activityLevel ??
            '',

          isPregnant:
            profile.pregnant ?? false,

          isBreastfeeding:
            profile.breastFeeding ?? false,

          currentStreak:
            Number(profile.currentStreak) || 0,

          bestStreak:
            Number(profile.bestStreak) || 0,

          streak:
            Number(profile.currentStreak) || 0,
        }));

        console.log('Get Profile API response:', profile);

        setProfileInfo({
          ...defaultProfileInfo,

          firstName:
            profile.firstName ?? '',

          lastName:
            profile.lastName ?? '',

          email:
            profile.email ?? '',

          bio:
            profile.bio ?? '',
        });

      } catch (error) {

        console.error(
          'Failed to load profile',
          error
        );

      }
    };

    fetchProfile();

  }, [currentUser]);

  const handleEditStat = (
    key,
    value
  ) => {

    if (
      key === 'gender' &&
      value !== 'FEMALE'
    ) {

      setStats(prev => ({
        ...prev,
        gender: value,
        isPregnant: false,
        isBreastfeeding: false,
      }));

      return;
    }

    setStats(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSaveProfile =
    async () => {

      setSaveMessage('');

      try {

        const payload = {

          age:
            stats.age,

          weight:
            stats.weight,

          height:
            stats.height,

          gender:
            stats.gender,

          activityLevel:
            stats.activityLevel,

          pregnant:
            stats.isPregnant,

          breastFeeding:
            stats.isBreastfeeding,

          firstName:
            profileInfo.firstName,

          lastName:
            profileInfo.lastName,

          email:
            profileInfo.email,

          bio:
            profileInfo.bio,
        };

        console.log(
          'PROFILE INFO:',
          profileInfo
        );

        console.log(
          'Calling PUT /profile/update',
          payload
        );

        await updateProfile(
          payload
        );

        console.log(
          'PUT /profile/update successful'
        );

        setSaveMessage(
          'Profile saved successfully!'
        );

        setTimeout(() => {
          setSaveMessage('');
        }, 3000);

      } catch (error) {

        console.error(
          'Failed to save profile',
          error
        );

        setSaveMessage(
          error.response?.data?.message ||
          'Failed to save profile.'
        );
      }
    };


  return (

    <div className="componentContainer profile-container">

      <ProfileHeader
        currentUser={currentUser}
      />

      <PersonalStats
        age={stats.age}
        weight={stats.weight}
        height={stats.height}
        streak={
          stats.currentStreak ??
          stats.streak
        }
        bestStreak={
          stats.bestStreak
        }
        onEditStat={
          handleEditStat
        }
      />

      <GenderSection
        selectedGender={
          stats.gender
        }
        onSelectGender={(gender) =>
          handleEditStat(
            'gender',
            gender
          )
        }
      />

      {stats.gender === 'FEMALE' && (

        <WomensHealthSection
          isPregnant={
            stats.isPregnant
          }
          isBreastfeeding={
            stats.isBreastfeeding
          }
          onTogglePregnant={() =>
            handleEditStat(
              'isPregnant',
              !stats.isPregnant
            )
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
        selectedActivity={
          stats.activityLevel
        }
        onSelectActivity={(activity) =>
          handleEditStat(
            'activityLevel',
            activity
          )
        }
      />

      <UpdateProfileForm
        formData={profileInfo}
        setFormData={
          setProfileInfo
        }
      />

      <div className="profile-save-wrapper">

        <button
          className="profile-save-btn"
          onClick={
            handleSaveProfile
          }
        >
          Save Profile
        </button>
      </div>
      {saveMessage && (
        <p className="profile-save-message">
          {saveMessage}
        </p>
      )}



    </div>
  );
};

Profile.propTypes = {
  currentUser: PropTypes.string,
};

export default Profile;