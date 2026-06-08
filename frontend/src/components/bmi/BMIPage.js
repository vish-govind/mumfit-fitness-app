import React, { useState, useEffect } from 'react';
import BMICalculator from './BMICalculator';
import DailyRecommendations from './DailyRecommendations';
import { getProfile } from '../../api';
import './bmi.css';

function BMIPage() {

    const [bmiData, setBmiData] = useState({
        bmi: 22.8,
        category: "Normal",
        bmr: 0,
        calories: 1550,
        water: 2.3
    });

    const [profile, setProfile] = useState(null);

    useEffect(() => {

        const loadProfile = async () => {

            try {

                const data = await getProfile();

                 console.log('PROFILE LOADED INSIDE BMI PAGE', data);

                setProfile(data);

               

            } catch (error) {

                console.error(
                    'Failed to load profile',
                    error
                );

            }
        };

        loadProfile();

    }, []);

    return (
        <div className="bmi-container">

            <h1 className="bmi-title">
                Your Health at a Glance
            </h1>

            <p className="bmi-subtitle">
                Understand your BMI and daily needs to support a healthy lifestyle.
            </p>

            <BMICalculator
                bmiData={bmiData}
                setBmiData={setBmiData}
                profile={profile}
            />

            <DailyRecommendations
                calories={bmiData.calories}
                water={bmiData.water}
                pregnant={profile?.pregnant ?? false}
                breastFeeding={profile?.breastFeeding ?? false}
            />

        </div>
    );
}

export default BMIPage;