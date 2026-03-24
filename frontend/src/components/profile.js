import React from 'react';
import profileImg from '../img/profile-avatar.jpg';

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

      <p>Profile details will appear here.</p>

    </div>
  );
};

export default Profile;