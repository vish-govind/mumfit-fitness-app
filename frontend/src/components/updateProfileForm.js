

import './updateProfileForm.css';
import React, { useState, useEffect } from 'react';
import { getProfile, updateProfile } from '../api';


const UpdateProfileForm = () => {
  // Replace with actual userId logic as needed
  const userId = 'currentUserId';
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', phone: '', age: '', bio: ''
  });
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    // Fetch profile data on mount
    const fetchProfile = async () => {
      try {
        const data = await getProfile(userId);
        setFormData(data);
      } catch (error) {
        // Optionally handle error
      }
    };
    fetchProfile();
  }, [userId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(userId, formData);
      setSuccessMessage('Profile saved successfully!');
      console.log('Profile data:', formData);
    } catch (error) {
      setSuccessMessage('');
      // Optionally handle error
    }
  };


  return (
    <div className="figma-container">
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

        {/* Row 2: Contact/Age */}
        <div className="figma-row">
          <div className="figma-field">
            <label>Phone Number</label>
            <input type="tel" name="phone" className="figma-input" placeholder="+1 (555) 000-0000" value={formData.phone} onChange={handleChange} />
          </div>
          <div className="figma-field">
            <label>Age</label>
            <input type="number" name="age" className="figma-input" placeholder="25" value={formData.age} onChange={handleChange} />
          </div>
        </div>

        {/* Bio */}
        <div className="figma-field">
          <label>Bio</label>
          <textarea name="bio" className="figma-input figma-textarea" rows="4" placeholder="Tell us about yourself..." value={formData.bio} onChange={handleChange}></textarea>
        </div>

        <button type="submit" className="figma-btn">Save Changes</button>
        {successMessage && <div style={{ color: 'green', marginTop: '10px' }}>{successMessage}</div>}
      </form>
    </div>
  );
};

export default UpdateProfileForm;