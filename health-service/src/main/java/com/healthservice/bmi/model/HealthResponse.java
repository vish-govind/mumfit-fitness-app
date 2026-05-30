package com.healthservice.bmi.model;

public class HealthResponse {

    private double bmi;
    private String category;
    private double bmr;
    private int recommendedCalories;
    private double recommendedWaterLiters;

    public HealthResponse() {
    }

    public HealthResponse(double bmi, String category, double bmr, int recommendedCalories,
            double recommendedWaterLiters) {
        this.bmi = bmi;
        this.category = category;
        this.bmr = bmr;
        this.recommendedCalories = recommendedCalories;
        this.recommendedWaterLiters = recommendedWaterLiters;
    }

      public double getBmi() {
        return bmi;
    }


    public String getCategory() {
        return category;
    }


    public double getBmr() {
        return bmr;
    }


    public int getRecommendedCalories() {
        return recommendedCalories;
    }


    public double getRecommendedWaterLiters() {
        return recommendedWaterLiters;
    }

}
