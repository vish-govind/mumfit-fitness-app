

import './updateProfileForm.css';
import React, { useState, useEffect } from 'react';
import { getProfile, updateProfile } from '../api';


const UpdateProfileForm = ({ currentUser }) => {
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', bio: ''
  });
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    // Fetch profile data on mount
    const fetchProfile = async () => {
      try {
        const data = await getProfile(currentUser);
        setFormData(data);
      } catch (error) {
        console.error('Failed to fetch profile');
      }
    };
    fetchProfile();
  }, [currentUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(formData, currentUser);
      setSuccessMessage('Profile saved successfully!');
      console.log('Profile data:', formData);
    } catch (error) {
      console.error('Error saving profile:', error);
      setSuccessMessage('');
    }
  };


  return (
    <div className="figma-container">
      <div className="gray-card">
        <div className="figma-heading">
          <div className="figma-title">Personal Information</div>
          <div>Update your personal details and contact information</div>
        </div>
        <form className="figma-form" onSubmit={handleSave}>
          {/* Row 1: Name */}
          <div className="figma-row">
            <div className="figma-field">
              <label>First Name</label>
              <input type="text" name="firstName" className="figma-input" placeholder="e.g. Jane" value={formData.firstName} onChange={handleChange} />
            </div>
            <div className="figma-field">
              <label>Last Name</label>
              <input type="text" name="lastName" className="figma-input" placeholder="e.g. Doe" value={formData.lastName} onChange={handleChange} />
            </div>
          </div>

          {/* Email */}
          <div className="figma-field">
            <label>Email Address</label>
            <input type="email" name="email" className="figma-input" placeholder="jane@example.com" value={formData.email} onChange={handleChange} />
          </div>

          {/* Bio */}
          <div className="figma-field">
            <label>Bio</label>
            <textarea name="bio" className="figma-input figma-textarea" rows="4" placeholder="Tell us about yourself..." value={formData.bio} onChange={handleChange}></textarea>
          </div>
        </form>
      </div>
      <div className="btn-wrapper">
        <button type="submit" className="figma-btn">Save Changes</button>
      </div>
      {successMessage && <div style={{ color: 'green', marginTop: '10px' }}>{successMessage}</div>}

    </div>
  );
};

export default UpdateProfileForm;