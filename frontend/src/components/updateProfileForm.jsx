import './updateProfileForm.css';
import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { FaUserEdit } from 'react-icons/fa';
import { getProfile, updateProfile } from '../api';

const validateEmailFormat = (email) => {
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(String(email).toLowerCase().trim());
};

const UpdateProfileForm = ({ currentUser }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    bio: '',
  });
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [emailError, setEmailError] = useState('');
  const [emailValid, setEmailValid] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getProfile();
        const next = {
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          email: data.email || '',
          bio: data.bio || '',
        };

        setFormData(next);
        if (next.email) {
          setEmailValid(validateEmailFormat(next.email));
        }
      } catch (fetchError) {
        console.error('Failed to fetch profile:', fetchError);
        setError('Unable to load profile details. Please try again.');
      }
    };

    fetchProfile();
  }, [currentUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    if (name === 'email') {
      setError('');

      const hasValue = value.trim().length > 0;
      const isValid = validateEmailFormat(value);

      if (hasValue && isValid) {
        setEmailError('');
        setEmailValid(true);
      } else if (hasValue) {
        setEmailError('Please enter a valid email address (e.g., name@example.com).');
        setEmailValid(false);
      } else {
        setEmailError('');
        setEmailValid(false);
      }
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const normalizedEmail = formData.email.trim();
    const isEmailValid = validateEmailFormat(normalizedEmail);

    if (isEmailValid) {
      try {
        const saved = await updateProfile({ ...formData, email: normalizedEmail });
        setFormData({
          firstName: saved.firstName || '',
          lastName: saved.lastName || '',
          email: saved.email || '',
          bio: saved.bio || '',
        });
        setEmailError('');
        setError('');
        setSuccessMessage('Profile saved successfully!');
      } catch (saveError) {
        console.error('Error saving profile:', saveError);
        setEmailError('');
        setEmailValid(false);
        const serverMessage = saveError.response?.data?.message || saveError.response?.data?.error;
        const networkMessage = saveError.message;
        setError(serverMessage || networkMessage || 'Error saving profile');
        setSuccessMessage('');
      }
    } else {
      setEmailError('Please enter a valid email address (e.g., name@example.com).');
      setEmailValid(false);
      setError('');
      setSuccessMessage('');
    }
  };

  let emailInputClassName = 'figma-input';
  if (emailError) {
    emailInputClassName = 'figma-input input-error';
  } else if (emailValid) {
    emailInputClassName = 'figma-input input-success';
  }

  return (
    <div className="figma-container">
      <div className="gray-card">
        <div className="figma-heading">
          <div className="personal-info-icon">
            <FaUserEdit />
          </div>
          <div className="figma-heading-text">
            <div className="figma-title">Personal Information</div>
            <div className="figma-subtitle">Update your personal details and contact information</div>
          </div>
        </div>
        <form className="figma-form" onSubmit={handleSave}>
          <div className="figma-row">
            <div className="figma-field">
              <label htmlFor="firstName">First Name</label>
              <input
                id="firstName"
                type="text"
                name="firstName"
                className="figma-input"
                placeholder="e.g. Jane"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="figma-field">
              <label htmlFor="lastName">Last Name</label>
              <input
                id="lastName"
                type="text"
                name="lastName"
                className="figma-input"
                placeholder="e.g. Doe"
                value={formData.lastName}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="figma-field">
            <label htmlFor="email">Email Address</label>
            <div className="email-input-wrapper">
              <input
                id="email"
                type="email"
                name="email"
                className={emailInputClassName}
                placeholder="jane@example.com"
                value={formData.email}
                onChange={handleChange}
              />
              {emailValid && !emailError && (
                <span className="email-checkmark" aria-hidden="true">OK</span>
              )}
            </div>
            {emailError && <div className="email-error-msg">{emailError}</div>}
            {error && <div className="email-error-msg">{error}</div>}
          </div>

          <div className="figma-field">
            <label htmlFor="bio">Bio</label>
            <textarea
              id="bio"
              name="bio"
              className="figma-input figma-textarea"
              rows="4"
              placeholder="Tell us about yourself..."
              value={formData.bio}
              onChange={handleChange}
            />
          </div>

          <div className="btn-wrapper">
            <button type="submit" className="figma-btn">
              Save Changes
            </button>
          </div>
        </form>
      </div>
      {successMessage && <div style={{ color: 'green', marginTop: '10px' }}>{successMessage}</div>}
    </div>
  );
};

UpdateProfileForm.propTypes = {
  currentUser: PropTypes.string,
};

export default UpdateProfileForm;
