import React, { useState } from 'react';
import BMICalculator from './BMICalculator';
import DailyRecommendations from './DailyRecommendations';
import './bmi.css';

function BMIPage() {

    const [bmiData, setBmiData] = useState({
        bmi: 22.8,
        category: "Normal",
        bmr: 0,
        calories: 1550,
        water: 2.3
    });
    const [pregnant] = useState(false);
    const [breastFeeding] = useState(false);


    return (
        <div className="bmi-container">
            <h1 className="bmi-title">Your Health at a Glance</h1>
            <p className="bmi-subtitle">
                Understand your BMI and daily needs to support a healthy lifestyle.
            </p>

            <BMICalculator
                bmiData={bmiData}
                setBmiData={setBmiData} />


            <DailyRecommendations
                calories={bmiData.calories}
                water={bmiData.water}
                pregnant={true}
                breastFeeding={false} />

        </div>
    );
}

export default BMIPage;