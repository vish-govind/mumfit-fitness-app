import React from 'react';
import './genderSelection.css';
import {
  FaMars,
  FaVenus,
  FaTransgender,
  FaUser
} from "react-icons/fa";

const genders = [
  {
    label: 'MALE',
    icon: <FaMars className="gender-icon male" />
  },
  {
    label: 'FEMALE',
    icon: <FaVenus className="gender-icon female" />
  },
  {
    label: 'NON_BINARY',
    icon: <FaTransgender className="gender-icon nonbinary" />
  },
  {
    label: 'PREFER_NOT_TO_SAY',
    icon: <FaUser className="gender-icon neutral" />
  },
];

const GenderSection = ({ selectedGender, onSelectGender }) => {

 const handleGenderClick = (gender) => {
  onSelectGender(gender);
};

  return (
    <div className="gender-card">

      <div className="section-heading">
        <div className="heading-icon">
          <FaUser />
        </div>

        <div>
          <h3>Personal Identity</h3>
          <p>
            This helps us personalize your calorie
            and water recommendations.
          </p>
        </div>
      </div>

      <div className="gender-options">

        {genders.map((gender) => (
          <div
            key={gender.label}
            className={`gender-option ${selectedGender === gender.label ? 'active' : ''
              }`}
            onClick={() => handleGenderClick(gender.label)}
          >

            {gender.icon}

            <span>
              {gender.label.replaceAll('_', ' ')}
            </span>

          </div>
        ))}

      </div>
    </div>
  );
};

export default GenderSection;