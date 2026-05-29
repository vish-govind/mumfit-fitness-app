package com.healthservice.bmi.controller;

import com.healthservice.bmi.model.HealthRequest;
import com.healthservice.bmi.model.HealthResponse;
import com.healthservice.bmi.service.HealthService;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@CrossOrigin(origins = {
        "http://localhost",
        "http://localhost:3000"
})
@RestController
@RequestMapping("/api/health")
public class HealthController {

    private static final Logger logger =
            LoggerFactory.getLogger(HealthController.class);

    private final HealthService healthService;

    public HealthController(HealthService healthService) {
        this.healthService = healthService;
    }

    @PostMapping("/recommendations")
    public HealthResponse getHealthRecommendations(
            @RequestBody HealthRequest request) {

        logger.info(
                "Received request: age={}, height={}, weight={}, gender={}, activityLevel={}, pregnant={}, breastFeeding={}",
                request.getAge(),
                request.getHeight(),
                request.getWeight(),
                request.getGender(),
                request.getActivityLevel(),
                request.isPregnant(),
                request.isBreastFeeding()
        );

        return healthService.calculateHealthMetrics(request);
    }
}