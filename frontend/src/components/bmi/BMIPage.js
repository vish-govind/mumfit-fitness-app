import React from 'react';
import BMICalculator from './BMICalculator';
import DailyRecommendations from './DailyRecommendations';
import './bmi.css';

function BMIPage() {
    return (
        <div className="bmi-container">
            <h1 className="bmi-title">Your Health at a Glance</h1>
            <p className="bmi-subtitle">
                Understand your BMI and daily needs to support a healthy lifestyle.
            </p>

            <BMICalculator />
            <DailyRecommendations />

        </div>
    );
}

export default BMIPage;