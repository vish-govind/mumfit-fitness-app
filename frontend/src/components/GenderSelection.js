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
    label: 'NON-BINARY',
    icon: <FaTransgender className="gender-icon nonbinary" />
  },
  {
    label: 'PREFER NOT TO SAY',
    icon: <FaUser className="gender-icon neutral" />
  },
];

const GenderSection = ({ selectedGender, onSelectGender }) => {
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
            className={`gender-option ${
              selectedGender === gender.label ? 'active' : ''
            }`}
            onClick={() => onSelectGender(gender.label)}
          >

            {gender.icon}

            <span>{gender.label}</span>

          </div>
        ))}

      </div>
    </div>
  );
};

export default GenderSection;