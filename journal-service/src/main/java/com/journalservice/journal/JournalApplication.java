package com.journalservice.journal;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@SpringBootApplication
public class JournalApplication {

    public static void main(String[] args) {
        SpringApplication.run(JournalApplication.class, args);
    }

    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/api/**")
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                        .allowedHeaders("*")
                        // Auth is via the Authorization header (no cookies), so we can
                        // match origins by pattern. Covers the CRA dev server (3000),
                        // the Docker/nginx build (80) and GitHub Codespaces forwards.
                        .allowedOriginPatterns(
                                "http://localhost",
                                "http://localhost:*",
                                "http://127.0.0.1",
                                "http://127.0.0.1:*",
                                "https://*.app.github.dev"
                        );
            }
        };
    }
}
