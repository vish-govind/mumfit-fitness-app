package com.healthservice.bmi.service;

import com.healthservice.bmi.model.ActivityLevel;
import com.healthservice.bmi.model.Gender;
import com.healthservice.bmi.model.HealthRequest;
import com.healthservice.bmi.model.HealthResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class HealthServiceTest {

        private HealthService healthService;

        @BeforeEach
        void setUp() {

                healthService = new HealthService();

                ReflectionTestUtils.setField(
                                healthService,
                                "pregnancyCalorieBonus",
                                300);

                ReflectionTestUtils.setField(
                                healthService,
                                "breastfeedingCalorieBonus",
                                500);

                ReflectionTestUtils.setField(
                                healthService,
                                "pregnancyWaterBonus",
                                0.7);

                ReflectionTestUtils.setField(
                                healthService,
                                "breastfeedingWaterBonus",
                                1.0);
        }

        private HealthRequest createValidRequest() {

                return new HealthRequest(
                                175, // height
                                70, // weight
                                30, // age
                                Gender.MALE,
                                ActivityLevel.MODERATELY_ACTIVE,
                                false,
                                false);
        }

        @Test
        void shouldCalculateHealthMetricsSuccessfully() {

                HealthResponse response = healthService.calculateHealthMetrics(createValidRequest());

                assertNotNull(response);
                assertEquals(22.9, response.getBmi(), 0.01);
                assertEquals("Normal", response.getCategory());
                assertEquals(1648.8, response.getBmr(), 0.01);
                assertEquals(2556, response.getRecommendedCalories());
                assertEquals(3.1, response.getRecommendedWaterLiters(), 0.01);
        }

        @Test
        void shouldReturnUnderweightCategory() {

                HealthRequest request = new HealthRequest(
                                175,
                                50,
                                30,
                                Gender.MALE,
                                ActivityLevel.SEDENTARY,
                                false,
                                false);

                HealthResponse response = healthService.calculateHealthMetrics(request);

                assertEquals("Underweight", response.getCategory());
        }

        @Test
        void shouldReturnOverweightCategory() {

                HealthRequest request = new HealthRequest(
                                175,
                                85,
                                30,
                                Gender.MALE,
                                ActivityLevel.SEDENTARY,
                                false,
                                false);

                HealthResponse response = healthService.calculateHealthMetrics(request);

                assertEquals("Overweight", response.getCategory());
        }

        @Test
        void shouldReturnObeseCategory() {

                HealthRequest request = new HealthRequest(
                                175,
                                100,
                                30,
                                Gender.MALE,
                                ActivityLevel.SEDENTARY,
                                false,
                                false);

                HealthResponse response = healthService.calculateHealthMetrics(request);

                assertEquals("Obese", response.getCategory());
        }

        @Test
        void shouldCalculateFemaleBmrCorrectly() {

                HealthRequest request = new HealthRequest(
                                175,
                                70,
                                30,
                                Gender.FEMALE,
                                ActivityLevel.SEDENTARY,
                                false,
                                false);

                HealthResponse response = healthService.calculateHealthMetrics(request);

               assertEquals(1482.8, response.getBmr(), 0.01);
        }

        @Test
        void shouldCalculateNonBinaryBmrCorrectly() {

                HealthRequest request = new HealthRequest(
                                175,
                                70,
                                30,
                                Gender.NON_BINARY,
                                ActivityLevel.SEDENTARY,
                                false,
                                false);

                HealthResponse response = healthService.calculateHealthMetrics(request);

               assertEquals(1565.8, response.getBmr(), 0.01);
        }

        @Test
        void shouldApplyPregnancyBonus() {

                HealthRequest request = new HealthRequest(
                                175,
                                70,
                                30,
                                Gender.FEMALE,
                                ActivityLevel.SEDENTARY,
                                true,
                                false);

                HealthResponse response = healthService.calculateHealthMetrics(request);

                assertEquals(2079, response.getRecommendedCalories());
                assertEquals(3.2, response.getRecommendedWaterLiters(), 0.01);
        }

        @Test
        void shouldApplyBreastfeedingBonus() {

                HealthRequest request = new HealthRequest(
                                175,
                                70,
                                30,
                                Gender.FEMALE,
                                ActivityLevel.SEDENTARY,
                                false,
                                true);

                HealthResponse response = healthService.calculateHealthMetrics(request);

                assertEquals(2279, response.getRecommendedCalories());
                assertEquals(3.5, response.getRecommendedWaterLiters(), 0.01);
        }

        @Test
        void shouldThrowExceptionWhenHeightTooLow() {

                HealthRequest request = new HealthRequest(
                                99,
                                70,
                                30,
                                Gender.MALE,
                                ActivityLevel.SEDENTARY,
                                false,
                                false);

                IllegalArgumentException exception = assertThrows(
                                IllegalArgumentException.class,
                                () -> healthService.calculateHealthMetrics(request));

                assertEquals(
                                "Acceptable height range is 100 cm to 250 cm",
                                exception.getMessage());
        }

        @Test
        void shouldThrowExceptionWhenWeightTooLow() {

                HealthRequest request = new HealthRequest(
                                175,
                                29,
                                30,
                                Gender.MALE,
                                ActivityLevel.SEDENTARY,
                                false,
                                false);

                IllegalArgumentException exception = assertThrows(
                                IllegalArgumentException.class,
                                () -> healthService.calculateHealthMetrics(request));

                assertEquals(
                                "Acceptable weight range is 30 Kg to 300 Kg",
                                exception.getMessage());
        }

        @Test
        void shouldThrowExceptionWhenAgeTooLow() {

                HealthRequest request = new HealthRequest(
                                175,
                                70,
                                12,
                                Gender.MALE,
                                ActivityLevel.SEDENTARY,
                                false,
                                false);

                IllegalArgumentException exception = assertThrows(
                                IllegalArgumentException.class,
                                () -> healthService.calculateHealthMetrics(request));

                assertEquals(
                                "Age must be between 13 and 150",
                                exception.getMessage());
        }

        @Test
        void shouldThrowExceptionWhenGenderIsNull() {

                HealthRequest request = new HealthRequest(
                                175,
                                70,
                                30,
                                null,
                                ActivityLevel.SEDENTARY,
                                false,
                                false);

                IllegalArgumentException exception = assertThrows(
                                IllegalArgumentException.class,
                                () -> healthService.calculateHealthMetrics(request));

                assertEquals(
                                "Gender is required",
                                exception.getMessage());
        }

        @Test
        void shouldThrowExceptionWhenActivityLevelIsNull() {

                HealthRequest request = new HealthRequest(
                                175,
                                70,
                                30,
                                Gender.MALE,
                                null,
                                false,
                                false);

                IllegalArgumentException exception = assertThrows(
                                IllegalArgumentException.class,
                                () -> healthService.calculateHealthMetrics(request));

                assertEquals(
                                "Activity level is required",
                                exception.getMessage());
        }
}