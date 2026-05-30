package com.healthservice.bmi.model;

public class HealthRequest {

    private double height;
    private double weight;
    private int age;
    private Gender gender;
    private ActivityLevel activityLevel;
    private boolean isPregnant;
    private boolean isBreastFeeding;

    public HealthRequest() {
    }

    public HealthRequest(double height, double weight, int age, Gender gender, ActivityLevel activityLevel,
            boolean isPregnant, boolean isBreastFeeding) {
        this.height = height;
        this.weight = weight;
        this.age = age;
        this.gender = gender;
        this.activityLevel = activityLevel;
        this.isPregnant = isPregnant;
        this.isBreastFeeding = isBreastFeeding;
    }

    public double getHeight() {
        return height;
    }

    public void setHeight(double height) {
        this.height = height;
    }

    public double getWeight() {
        return weight;
    }

    public void setWeight(double weight) {
        this.weight = weight;
    }

    public int getAge() {
        return age;
    }

    public void setAge(int age) {
        this.age = age;
    }

    public Gender getGender() {
        return gender;
    }

    public void setGender(Gender gender) {
        this.gender = gender;
    }

    public ActivityLevel getActivityLevel() {
        return activityLevel;
    }

    public void setActivityLevel(ActivityLevel activityLevel) {
        this.activityLevel = activityLevel;
    }

    public boolean isPregnant() {
        return isPregnant;
    }

    public void setPregnant(boolean isPregnant) {
        this.isPregnant = isPregnant;
    }

    public boolean isBreastFeeding() {
        return isBreastFeeding;
    }

    public void setBreastFeeding(boolean isBreastFeeding) {
        this.isBreastFeeding = isBreastFeeding;
    }

}
