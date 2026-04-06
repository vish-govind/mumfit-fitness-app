import React, { useState, useEffect, useRef } from 'react';
import defaultImg from '../img/profile-avatar.jpg';
import './ProfileHeader.css';

const ProfileHeader = ({ currentUser }) => {

  // Always load the profile image from localStorage
  const [image, setImage] = useState(() => {
    return localStorage.getItem(`profileImage_${currentUser}`);
  });

  //Allows reselecting the same image again by making it's ref null
  const fileInputRef = useRef(null);

  // Whenever user sets an image or removes an image useEffect
  // updates the local storage
  useEffect(() => {
    if (image) {
      localStorage.setItem(`profileImage_${currentUser}`, image);
    } else {
      localStorage.removeItem(`profileImage_${currentUser}`);
    }
  }, [image, currentUser]);

  // Convert uploaded file (i.e, image) into base64 format before saving it to
  // React state and local storage
  const handleImageChange = (e) => {
    
    // Gets the first image if multiple images are selected
    const file = e.target.files[0];

    if (file) {
      const reader = new FileReader();

      reader.onloadend = () => {
        setImage(reader.result);
        fileInputRef.current.value = null;
      };

      reader.readAsDataURL(file);
    }
  };

  // Remove image
  const handleRemoveImage = () => {
    setImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = null;
    }
  };

  return (
    <div className="profile-header">
      {/* Shows defaultImg or uploadedImg if present*/}
      <div className="image-container">
        <img
          src={image || defaultImg}
          alt="User profile"
          className="profile-avatar-large"
        />

        {/* Image Upload */}
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          id="imageUpload"
          className="file-input"
          ref={fileInputRef}
        />

        {/* Hover overlay - change */}
        <label htmlFor="imageUpload" className="image-overlay">
          Change
        </label>

        {/* Hover overlay - remove */}
        {image && (
          <div className="remove-overlay" onClick={handleRemoveImage}>
            Remove
          </div>
        )}
      </div>

      <h2>Hi {currentUser}!!</h2>
      <hr />
    </div>
  );
};

export default ProfileHeader;