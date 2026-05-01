package com.healthservice.bmi.model;

public class BmiResponse {

    private double bmi;
    private String category;
    private int recommendedCalories;
    private double recommendedWaterLiters;

    public BmiResponse(double bmi, String category, int recommendedCalories, double recommendedWaterLiters) {
        this.bmi = bmi;
        this.category = category;
        this.recommendedCalories = recommendedCalories;
        this.recommendedWaterLiters = recommendedWaterLiters;
    }

    public double getBmi() {
        return bmi;
    }

    public String getCategory() {
        return category;
    }

    public int getRecommendedCalories() {
        return recommendedCalories;
    }

    public double getRecommendedWaterLiters() {
        return recommendedWaterLiters;
    }

}
