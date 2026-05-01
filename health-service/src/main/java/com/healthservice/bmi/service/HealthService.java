package com.healthservice.bmi.service;

import org.slf4j.LoggerFactory;
import org.slf4j.Logger;
import org.springframework.stereotype.Service;

import com.healthservice.bmi.model.BmiResponse;

@Service
public class HealthService {
    private static final Logger logger = LoggerFactory.getLogger(HealthService.class);

    public BmiResponse calculateBmi(double heightCm, double weightKg, int age) {

        logger.info("Calculating BMI for height={} cm, weight={} kg and age={}", heightCm, weightKg, age);

        if (heightCm < 91.0 || heightCm > 274.0) {
            throw new IllegalArgumentException("Acceptable height range is 91 cm to 274 cm");
        }

        if (weightKg < 10.0 || weightKg > 300.0) {
            throw new IllegalArgumentException("Acceptable weight range is 10 Kg to 300 kg");
        }

        if (age <= 0) {
            throw new IllegalArgumentException("Age must be greater than 0");
        }

        double heightMeters = heightCm / 100;

        // Calculate BMI
        double bmi = weightKg / (heightMeters * heightMeters);
        bmi = Math.round(bmi * 10.0) / 10.0;
        logger.debug("Calculated BMI value: {}", bmi);

        // Determine category
        String category;
        if (bmi < 18.5) {
            category = "Underweight";
        } else if (bmi < 24.9) {
            category = "Normal";
        } else if (bmi < 29.9) {
            category = "Overweight";
        } else {
            category = "Obese";
        }

        // Calorie recommendation
        int calories = (int) (weightKg * 25);

        // Water intake recommendation
        double water = weightKg * 0.033;
        water = Math.round(water * 10.0) / 10.0;

        logger.info("BMI category: {}, Calories: {}, Water: {}", category, calories, water);

        return new BmiResponse(bmi, category, calories, water);

    }

}