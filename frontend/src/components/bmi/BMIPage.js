import React, { useState } from 'react';
import BMICalculator from './BMICalculator';
import DailyRecommendations from './DailyRecommendations';
import ActivityLevelSelector from './ActivityLevelSelector';
import './bmi.css';

function BMIPage() {

     const [activityLevel, setActivityLevel] =
        useState("MODERATELY_ACTIVE");

    const [bmiData, setBmiData] = useState({
        bmi: 22.8,
        category: "Normal",
        calories: 1550,
        water: 2.3
    });

    return (
        <div className="bmi-container">
            <h1 className="bmi-title">Your Health at a Glance</h1>
            <p className="bmi-subtitle">
                Understand your BMI and daily needs to support a healthy lifestyle.
            </p>

            <BMICalculator
                bmiData={bmiData}
                setBmiData={setBmiData} />

               <ActivityLevelSelector
                activityLevel={activityLevel}
                setActivityLevel={setActivityLevel}
            />


            <DailyRecommendations
                calories={bmiData.calories}
                water={bmiData.water} />

        </div>
    );
}

export default BMIPage;