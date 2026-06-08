import React, { useState, useEffect } from 'react';
import BMIGauge from './BMIGauge';
import './bmi.css';
import { getHealthRecommendations } from '../../api';
import { LuRefreshCcw } from "react-icons/lu";
import { FiUser } from "react-icons/fi";
import { FiShoppingBag } from "react-icons/fi";
import bmiIcon from '../../img/BMI_Calculator.png';

function BMICalculator({ bmiData, setBmiData, profile }) {

    // INPUT STATE
    const [height, setHeight] = useState(165);
    const [weight, setWeight] = useState(62);

    const age = profile?.age ?? 25;
    const gender = profile?.gender ?? "PREFER_NOT_TO_SAY";
    const activityLevel =
        profile?.activityLevel ?? "MODERATELY_ACTIVE";
    const pregnant = profile?.pregnant ?? false;
    const breastFeeding = profile?.breastFeeding ?? false;

    const [heightError, setHeightError] = useState('');
    const [weightError, setWeightError] = useState('');

    // API CALL
    const calculateBMI = async (
        currentHeight = height,
        currentWeight = weight
    ) => {

        console.log(
            'Sending request',
            {
                currentHeight,
                currentWeight
            }
        );

        try {

            setHeightError('');
            setWeightError('');

            const data = await getHealthRecommendations({
                height: Number(currentHeight),
                weight: Number(currentWeight),
                age: Number(age),
                gender,
                activityLevel,
                pregnant,
                breastFeeding
            });

            console.log(data);

            setBmiData({
                bmi: data.bmi,
                category: data.category,
                bmr: data.bmr,
                calories: data.recommendedCalories,
                water: data.recommendedWaterLiters
            });

        } catch (error) {

            console.error(error);

            const errorMessage =
                error?.response?.data?.message ||
                error.message ||
                "Failed to fetch health recommendations";

            if (
                errorMessage
                    .toLowerCase()
                    .includes('height')
            ) {
                setHeightError(errorMessage);
            }

            if (
                errorMessage
                    .toLowerCase()
                    .includes('weight')
            ) {
                setWeightError(errorMessage);
            }
        }
    };

    useEffect(() => {

        if (!profile) {
            return;
        }

        setHeight(
            profile.height ?? 165
        );

        setWeight(
            profile.weight ?? 62
        );

        calculateBMI(
            profile.height ?? 165,
            profile.weight ?? 62
        );

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [profile]);

    // SUCCESS MESSAGE
    const getMessage = () => {

        switch (bmiData.category) {

            case "Underweight":
                return "You are underweight. Consider a balanced diet.";

            case "Normal":
                return "Great job! Your BMI is in healthy range.";

            case "Overweight":
                return "You are overweight. Try regular exercise.";

            case "Obese":
                return "BMI indicates obesity. Consider consulting a doctor.";

            default:
                return "";
        }
    };

    // MESSAGE STYLES
    const getMessageStyles = () => {

        if (bmiData.bmi < 18.5) {
            return {
                background: '#eef6fb',
                border: '#d6e9f7',
                text: '#4e9ac7',
                icon: '#80b8dd'
            };
        }

        if (bmiData.bmi < 25.0) {
            return {
                background: '#eef8eb',
                border: '#dcefd6',
                text: '#29b40d',
                icon: '#63b946'
            };
        }

        if (bmiData.bmi < 30.0) {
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
                        <img
                            src={bmiIcon}
                            alt="BMI Icon"
                        />
                    </div>

                    <div>
                        <h4 className="bmi-heading">
                            BMI Calculator
                        </h4>

                        <p className="bmi-subtext">
                            Based on your profile information
                        </p>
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
                        onChange={(e) => {
                            setHeight(e.target.value);
                            setHeightError('');
                        }}
                    />

                    <span className="input-unit">
                        cm
                    </span>

                </div>

                {heightError && (
                    <p className="field-error">
                        {heightError}
                    </p>
                )}

                {/* WEIGHT */}
                <label>Weight</label>

                <div className="input-box">

                    <FiShoppingBag className="input-icon" />

                    <input
                        type="number"
                        value={weight}
                        onChange={(e) => {
                            setWeight(e.target.value);
                            setWeightError('');
                        }}
                    />

                    <span className="input-unit">
                        kg
                    </span>

                </div>

                {weightError && (
                    <p className="field-error">
                        {weightError}
                    </p>
                )}

                {/* BUTTON */}
                <button
                    className="bmi-btn"
                    onClick={() =>
                        calculateBMI(height, weight)
                    }
                >

                    <LuRefreshCcw className="btn-icon" />

                    Recalculate

                </button>

            </div>

            {/* RIGHT SIDE */}
            <div className="bmi-output">

                {/* BMI GAUGE */}
                <BMIGauge bmi={bmiData.bmi} />

                {/* MESSAGE */}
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