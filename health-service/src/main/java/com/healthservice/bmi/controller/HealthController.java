package com.healthservice.bmi.controller;

import org.slf4j.LoggerFactory;
import org.slf4j.Logger;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.healthservice.bmi.model.BmiResponse;
import com.healthservice.bmi.service.HealthService;
import org.springframework.web.bind.annotation.CrossOrigin;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/health")
public class HealthController {

    private static final Logger logger = LoggerFactory.getLogger(HealthController.class);

    private final HealthService healthService;

    public HealthController(HealthService healthService) {
        this.healthService = healthService;
    }

    @GetMapping("/bmi")
    public BmiResponse getBmi(
            @RequestParam double height,
            @RequestParam double weight,
            @RequestParam int age) {
        logger.info("Received BMI request with height={}, weight={} and age={}", height, weight, age);

        return healthService.calculateBmi(height, weight, age);
    }
}