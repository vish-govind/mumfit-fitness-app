import React from 'react';
import {
    FaFireAlt,
    FaTint,
    FaLightbulb
} from 'react-icons/fa';
import './dailyRecommendations.css';
import healthTip from '../../img/health_tip.png';

function DailyRecommendations({ calories, water, pregnant, breastFeeding }) {

    return (

        <div className="daily-section">

            <h2 className="daily-title">
                Daily Intake Recommendations
            </h2>

            <p className="daily-subtitle">
                Personalized daily targets based on your age, height, weight and activity level.
            </p>

            <div className="daily-cards">

                {/* CALORIE CARD */}
                <div className="daily-card">

                    <div className="card-header">

                        <div className="daily-icon">
                            <FaFireAlt />
                        </div>

                        <h4>
                            Calorie Intake
                        </h4>

                    </div>

                    <div className="daily-value">

                        {calories}

                        <span>
                            {" "}kcal
                        </span>

                    </div>

                    <div className="divider"></div>

                    <div className="card-description">

                        <div className="small-icon">
                            <FaFireAlt />
                        </div>

                        <p>
                            Recommended daily calorie intake to maintain a healthy lifestyle.
                        </p>

                    </div>

                </div>

                {/* WATER CARD */}
                <div className="daily-card">

                    <div className="card-header">

                        <div className="daily-icon">
                            <FaTint />
                        </div>

                        <h4>
                            Water Intake
                        </h4>

                    </div>

                    <div className="daily-value">

                        {water}

                        <span>
                            {" "}L
                        </span>

                    </div>

                    <div className="divider"></div>

                    <div className="card-description">

                        <div className="small-icon">
                            <FaTint />
                        </div>

                        <p>
                            Recommended daily water intake to stay hydrated and healthy.
                        </p>

                    </div>

                </div>

            </div>

            {(pregnant || breastFeeding) && (
                <div className="medical-warning">
                    Warning: If you are pregnant or breastfeeding, please consult your doctor before following these calorie and water recommendations.
                </div>
            )}

            {/* HEALTH TIP */}
            <div className="health-tip">

                <div className="tip-icon">
                    <FaLightbulb />
                </div>

                <div>

                    <h4>
                        Health Tip
                    </h4>

                    <p>
                        A balanced diet and regular movement are key to a healthy lifestyle.
                        Stay consistent and listen to your body.
                    </p>

                </div>

                <img
                    src={healthTip}
                    alt="Healthy lifestyle"
                    className="health-tip-image"
                />

            </div>

            <p className="note-text">
                Note: Calorie and water recommendations are estimates and should not replace professional medical advice;
            </p>

        </div>
    );
}

export default DailyRecommendations;