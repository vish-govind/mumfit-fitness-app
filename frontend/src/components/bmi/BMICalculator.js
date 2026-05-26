import React, { useState } from 'react';
import BMIGauge from './BMIGauge';
import './bmi.css';
import { LuRefreshCcw } from "react-icons/lu";
import { FiUser } from "react-icons/fi";
import { FiShoppingBag } from "react-icons/fi";
import bmiIcon from '../../img/BMI_Calculator.png';

function BMICalculator({ bmiData, setBmiData }) {

    // INPUT STATE
    const [age, setAge] = useState(25);
    const [height, setHeight] = useState(165);
    const [weight, setWeight] = useState(62);

    // API CALL
    const calculateBMI = async () => {

        try {

            const response = await fetch(
                `http://localhost:8083/api/health/bmi?height=${height}&weight=${weight}&age=${age}`
            );

            if (!response.ok) {
                throw new Error("Failed to fetch BMI data");
            }

            // BACKEND RESPONSE
            const data = await response.json();
            console.log(data);
            // UPDATE PARENT STATE
            setBmiData({
                bmi: data.bmi,
                category: data.category,
                calories: data.recommendedCalories,
                water: data.recommendedWaterLiters
            });

        } catch (error) {

            console.error(error);
            alert(error.message);

        }
    };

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

        if (bmiData.bmi < 25) {
            return {
                background: '#eef8eb',
                border: '#dcefd6',
                text: '#29b40d',
                icon: '#63b946'
            };
        }

        if (bmiData.bmi < 30) {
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
                        onChange={(e) => setHeight(e.target.value)}
                    />

                    <span className="input-unit">
                        cm
                    </span>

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

                    <span className="input-unit">
                        kg
                    </span>

                </div>

                {/* BUTTON */}
                <button
                    className="bmi-btn"
                    onClick={calculateBMI}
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