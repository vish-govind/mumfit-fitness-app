import React from 'react';
import profileImg from '../img/profile-avatar.jpg';
import UpdateProfileForm from './updateProfileForm';
import PersonalStats from './PersonalStats';

const Profile = ({ currentUser }) => {
  return (
    <div className="componentContainer profile-container">
      <img
        src={profileImg}
        alt="User profile"
        className="profile-avatar-large"
      />
      <h2>Hi {currentUser}!!</h2>
      <hr />
      <PersonalStats age={26} weight={61} height={'5\'6"'} streak={12} />
      <UpdateProfileForm currentUser={currentUser} />

    </div>
  );
};

export default Profile;