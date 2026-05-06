import React, { useState } from 'react';
import BMIGauge from './BMIGauge';
import './bmi.css';
import { LuRefreshCcw } from "react-icons/lu";
import { FiUser } from "react-icons/fi";
import { FiShoppingBag } from "react-icons/fi";
import bmiIcon from '../../img/BMI_Calculator.png';

// DEFAULT INPUT
function BMICalculator() {
  const [height, setHeight] = useState(165);
  const [weight, setWeight] = useState(62);
  const [bmi, setBmi] = useState(22.8);

 // CALCULATE BMI 
  const calculateBMI = () => {
    const h = height / 100;
    const result = parseFloat((weight / (h * h)).toFixed(1));
    setBmi(result);
  };
 
  // SUCCESS MESSAGES
  const getMessage = () => {
    if (bmi < 18.5) return "You are underweight. Consider a balanced diet.";
    if (bmi < 25) return "Great job! Your BMI is in healthy range.";
    if (bmi < 30) return "You are overweight. Try regular exercise.";
    return "BMI indicates obesity. Consider consulting a doctor.";
  };

 // SUCCESS MESSAGE CUSTOMIZATION
  const getMessageStyles = () => {
    if (bmi < 18.5) {
      return {
        background: '#eef6fb',
        border: '#d6e9f7',
        text: '#4e9ac7',
        icon: '#80b8dd'
      };
    }

    if (bmi < 25) {
      return {
        background: '#eef8eb',
        border: '#dcefd6',
        text: '#29b40d',
        icon: '#63b946'
      };
    }

    if (bmi < 30) {
      return {
        background: '#fff5e9',
        border: '#ffe2ba',
        text: '#e58a00',
        icon: '#F39C12'
      };
    }

    return {
      background: '#fff0f0',
      border: '#ffd6d6',
      text: '#e74c3c',
      icon: '#E74C3C'
    };
  };

  const styles = getMessageStyles();

  return (
    <div className="bmi-card">

      {/* LEFT SIDE */}
      <div className="bmi-inputs">

        {/* HEADER */}
        <div className="bmi-header">
          <div className="bmi-icon">
            <img src={bmiIcon} alt="BMI Icon" />
          </div>

          <div>
            <h4 className="bmi-heading">BMI Calculator</h4>
            <p className="bmi-subtext">Based on your profile information</p>
          </div>
        </div>

        {/* HEIGHT */}
        <label>Height</label>
        <div className="input-box">
          <span className="input-icon">
            <FiUser />
          </span>

          <input
            type="number"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
          />

          <span className="input-unit">cm</span>
        </div>

        {/* WEIGHT */}
        <label>Weight</label>
        <div className="input-box">
          <FiShoppingBag className="input-icon" />

          <input
            type="number"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />

          <span className="input-unit">kg</span>
        </div>

        {/* RECALCULATE BUTTON */}
        <button className="bmi-btn" onClick={calculateBMI}>
          <LuRefreshCcw className="btn-icon" />
          Recalculate
        </button>

      </div>

      {/* RIGHT SIDE */}
      <div className="bmi-output">
        {/* GAUGE CARD */}
        <BMIGauge bmi={bmi} />

        <div
          className="bmi-message"
          style={{
            background: styles.background,
            borderColor: styles.border
          }}
        >
          <div
            className="success-icon"
            style={{
              background: styles.icon
            }}
          >
            ✔
          </div>

          <p style={{ color: styles.text }}>
            {getMessage()}
          </p>
        </div>
      </div>

    </div>
  );
}

export default BMICalculator;