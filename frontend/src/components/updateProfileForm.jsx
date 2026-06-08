import './updateProfileForm.css';
import React from 'react';
import PropTypes from 'prop-types';
import { FaUserEdit } from 'react-icons/fa';

const validateEmailFormat = (email) => {
  const re =
    /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  return re.test(
    String(email)
      .toLowerCase()
      .trim()
  );
};

const UpdateProfileForm = ({
  formData,
  setFormData,
}) => {

  const [emailError, setEmailError] =
    React.useState('');

  const [emailValid, setEmailValid] =
    React.useState(false);

  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });

    if (name === 'email') {

      const hasValue =
        value.trim().length > 0;

      const isValid =
        validateEmailFormat(value);

      if (hasValue && isValid) {

        setEmailError('');
        setEmailValid(true);

      } else if (hasValue) {

        setEmailError(
          'Please enter a valid email address (e.g., name@example.com).'
        );

        setEmailValid(false);

      } else {

        setEmailError('');
        setEmailValid(false);

      }
    }
  };

  let emailInputClassName =
    'figma-input';

  if (emailError) {

    emailInputClassName =
      'figma-input input-error';

  } else if (emailValid) {

    emailInputClassName =
      'figma-input input-success';

  }

  return (

    <div className="figma-container">

      <div className="gray-card">

        <div className="figma-heading">

          <div className="personal-info-icon">
            <FaUserEdit />
          </div>

          <div className="figma-heading-text">

            <div className="figma-title">
              Personal Information
            </div>

            <div className="figma-subtitle">
              Update your personal details and contact information
            </div>

          </div>

        </div>

        <div className="figma-form">

          <div className="figma-row">

            <div className="figma-field">

              <label htmlFor="firstName">
                First Name
              </label>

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

              <label htmlFor="lastName">
                Last Name
              </label>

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

            <label htmlFor="email">
              Email Address
            </label>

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

                <span
                  className="email-checkmark"
                  aria-hidden="true"
                >
                  OK
                </span>

              )}

            </div>

            {emailError && (

              <div className="email-error-msg">
                {emailError}
              </div>

            )}

          </div>

          <div className="figma-field">

            <label htmlFor="bio">
              Bio
            </label>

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

        </div>

      </div>

    </div>

  );
};

UpdateProfileForm.propTypes = {
  formData: PropTypes.object.isRequired,
  setFormData: PropTypes.func.isRequired,
};

export default UpdateProfileForm;