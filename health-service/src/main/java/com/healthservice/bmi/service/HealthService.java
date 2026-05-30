package com.healthservice.bmi.service;

import com.healthservice.bmi.model.ActivityLevel;
import com.healthservice.bmi.model.Gender;
import com.healthservice.bmi.model.HealthRequest;
import com.healthservice.bmi.model.HealthResponse;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class HealthService {

    private static final Logger logger = LoggerFactory.getLogger(HealthService.class);

    @Value("${health.calories.pregnancy-bonus}")
    private int pregnancyCalorieBonus;

    @Value("${health.calories.breastfeeding-bonus}")
    private int breastfeedingCalorieBonus;

    @Value("${health.water.pregnancy-bonus}")
    private double pregnancyWaterBonus;

    @Value("${health.water.breastfeeding-bonus}")
    private double breastfeedingWaterBonus;

    public HealthResponse calculateHealthMetrics(HealthRequest request) {

        logger.info("Calculating health metrics");

        validateRequest(request);

        double heightCm = request.getHeight();
        double weightKg = request.getWeight();
        int age = request.getAge();

        double heightMeters = heightCm / 100.0;

        // BMI Calculation
        double bmi = weightKg / (heightMeters * heightMeters);
        bmi = roundToOneDecimal(bmi);

        logger.debug("Calculated BMI={}", bmi);

        // BMI Category
        String category = determineBmiCategory(bmi);

        logger.debug("BMI category: {}", category);

        // BMR Calculation
        double bmr = calculateBmr(request);
        bmr = roundToOneDecimal(bmr);

        logger.debug("Calculated BMR={}", bmr);

        // Daily Calories
        double calories = bmr * request.getActivityLevel().getMultiplier();

        /*
         * Pregnancy calorie increase
         * Approx recommendation:
         * +300 kcal/day
         */
        if (request.isPregnant()) {
            calories += pregnancyCalorieBonus;
        }

        /*
         * Breastfeeding calorie increase
         * Approx recommendation:
         * +500 kcal/day
         */
        if (request.isBreastFeeding()) {
            calories += breastfeedingCalorieBonus;
        }

        int recommendedCalories = (int) Math.round(calories);

        logger.debug("Recommended Calories: {}", recommendedCalories);

        // Water Intake
        double waterLiters = calculateWaterIntake(request);

        logger.debug("Recommended water intake: {}", waterLiters);

        logger.info(
                "Health metrics calculated successfully: BMI={}, Category={}, Calories={}, Water={}",
                bmi,
                category,
                recommendedCalories,
                waterLiters);

        return new HealthResponse(
                bmi,
                category,
                bmr,
                recommendedCalories,
                waterLiters);
    }

    private void validateRequest(HealthRequest request) {

        logger.info("Validating input health request");

        if (request.getHeight() < 100.0 || request.getHeight() > 250.0) {

            logger.error(
                    "Validation failed: height {} is outside allowed range (100-250 cm)",
                    request.getHeight());

            throw new IllegalArgumentException(
                    "Acceptable height range is 100 cm to 250 cm");
        }

        if (request.getWeight() < 30.0 || request.getWeight() > 300.0) {

            logger.error(
                    "Validation failed: weight {} is outside allowed range (30-300 Kg)",
                    request.getWeight());

            throw new IllegalArgumentException(
                    "Acceptable weight range is 30 Kg to 300 Kg");
        }

        if (request.getAge() < 13 || request.getAge() > 150) {

            logger.error(
                    "Validation failed: age {} is outside allowed range (13-150)",
                    request.getAge());

            throw new IllegalArgumentException(
                    "Age must be between 13 and 150");
        }

        if (request.getGender() == null) {

            logger.error("Validation failed: gender is null");

            throw new IllegalArgumentException(
                    "Gender is required");
        }

        if (request.getActivityLevel() == null) {

            logger.error("Validation failed: activity level is null");

            throw new IllegalArgumentException(
                    "Activity level is required");
        }

        logger.info("Validated input health request");
    }

    private String determineBmiCategory(double bmi) {

        if (bmi < 18.5) {
            return "Underweight";
        }

        if (bmi < 25.0) {
            return "Normal";
        }

        if (bmi < 30.0) {
            return "Overweight";
        }

        return "Obese";
    }

    private double calculateBmr(HealthRequest request) {

        double weight = request.getWeight();
        double height = request.getHeight();
        int age = request.getAge();

        Gender gender = request.getGender();

        /*
         * Mifflin-St Jeor Equation
         */

        if (gender == Gender.MALE) {

            return (10 * weight)
                    + (6.25 * height)
                    - (5 * age)
                    + 5;
        }

        /*
         * FEMALE
         */
        if (gender == Gender.FEMALE) {

            return (10 * weight)
                    + (6.25 * height)
                    - (5 * age)
                    - 161;
        }

        /*
         * NON_BINARY / PREFER_NOT_TO_SAY
         *
         * Use average of male/female formulas
         * to avoid biased assumptions.
         */
        double maleBmr = (10 * weight)
                + (6.25 * height)
                - (5 * age)
                + 5;

        double femaleBmr = (10 * weight)
                + (6.25 * height)
                - (5 * age)
                - 161;

        return (maleBmr + femaleBmr) / 2.0;
    }

    private double calculateWaterIntake(HealthRequest request) {

        /*
         * General recommendation:
         * 35 ml per kg body weight
         */

        double waterLiters = request.getWeight() * 0.035;

        /*
         * Activity adjustment
         */

        ActivityLevel activityLevel = request.getActivityLevel();

        switch (activityLevel) {

            case LIGHTLY_ACTIVE:
                waterLiters += 0.3;
                break;

            case MODERATELY_ACTIVE:
                waterLiters += 0.6;
                break;

            case VERY_ACTIVE:
                waterLiters += 1.0;
                break;

            case SUPER_ACTIVE:
                waterLiters += 1.5;
                break;

            default:
                break;
        }

        /*
         * Pregnancy adjustment
         */
        if (request.isPregnant()) {
            waterLiters += pregnancyWaterBonus;
        }

        /*
         * Breastfeeding adjustment
         */
        if (request.isBreastFeeding()) {
            waterLiters += breastfeedingWaterBonus;
        }

        return roundToOneDecimal(waterLiters);
    }

    private double roundToOneDecimal(double value) {

        return Math.round(value * 10.0) / 10.0;
    }
}