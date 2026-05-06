import React from 'react';
import BMICalculator from './BMICalculator';
import './bmi.css';

function BMIPage() {
    return (
        <div className="bmi-container">
            <h2 className="bmi-title">Your Health at a Glance</h2>
            <p className="bmi-subtitle">
                Understand your BMI and daily needs to support a healthy lifestyle.
            </p>

            <BMICalculator />

        </div>
    );
}

export default BMIPage;