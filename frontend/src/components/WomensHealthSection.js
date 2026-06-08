import React from 'react';
import './womensHealthSection.css';
import {
  FaHeartbeat,
  FaBaby,
  FaBabyCarriage
} from "react-icons/fa";

const WomensHealthSection = ({
  isPregnant,
  isBreastfeeding,
  onTogglePregnant,
  onToggleBreastfeeding,
}) => {

  const handlePregnantToggle = () => {
    onTogglePregnant();
  };

  const handleBreastfeedingToggle = () => {
    onToggleBreastfeeding();
  };

  return (
    <div className="women-health-card">

      <div className="women-header">

        <div className="women-icon">
          <FaHeartbeat />
        </div>

        <div className="women-header-text">

          <h3>Motherhood Wellness</h3>

          <p>
            Pregnancy and breastfeeding may increase
            your daily calorie needs.
          </p>

        </div>

      </div>

      <div className="health-row">

        <div className="health-left">

          <div className="health-circle">
            <FaBaby />
          </div>

          <div>
            <h4>Pregnant</h4>
            <p>Are you currently pregnant?</p>
          </div>

        </div>

        <label className="switch">
          <input
            type="checkbox"
            checked={isPregnant}
            onChange={handlePregnantToggle}
          />
          <span className="slider"></span>
        </label>

      </div>

      <div className="health-row">

        <div className="health-left">

          <div className="health-circle">
            <FaBabyCarriage />
          </div>

          <div>
            <h4>Breastfeeding</h4>
            <p>Are you currently breastfeeding?</p>
          </div>

        </div>

        <label className="switch">
          <input
            type="checkbox"
            checked={isBreastfeeding}
            onChange={handleBreastfeedingToggle}
          />
          <span className="slider"></span>
        </label>

      </div>

    </div>
  );
};

export default WomensHealthSection;