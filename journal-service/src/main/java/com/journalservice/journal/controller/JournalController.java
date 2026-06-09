package com.journalservice.journal.controller;

import com.journalservice.journal.dto.JournalDtos.EntryRequest;
import com.journalservice.journal.dto.JournalDtos.EntryResponse;
import com.journalservice.journal.dto.JournalDtos.InsightsResponse;
import com.journalservice.journal.dto.JournalDtos.MoodSleepPoint;
import com.journalservice.journal.dto.JournalDtos.MoodTrendPoint;
import com.journalservice.journal.dto.JournalDtos.SleepIngest;
import com.journalservice.journal.service.JournalService;
import com.journalservice.journal.util.JwtTokenProvider;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import javax.validation.Valid;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/journal")
public class JournalController {

    private final JournalService service;
    private final JwtTokenProvider jwt;

    public JournalController(JournalService service, JwtTokenProvider jwt) {
        this.service = service;
        this.jwt = jwt;
    }

    /** Resolve the caller from the Bearer token (same contract as the other services). */
    private String currentUser(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing or invalid Authorization header.");
        }
        String token = authHeader.substring(7);
        if (!jwt.validateToken(token)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid or expired token.");
        }
        return jwt.getUserIdFromToken(token);
    }

    @GetMapping("/entries")
    public List<EntryResponse> entries(
            @RequestHeader(value = "Authorization", required = false) String auth,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return service.getEntries(currentUser(auth), from, to);
    }

    @PostMapping("/entries")
    @ResponseStatus(HttpStatus.CREATED)
    public EntryResponse save(
            @RequestHeader(value = "Authorization", required = false) String auth,
            @Valid @RequestBody EntryRequest body) {
        return service.save(currentUser(auth), body);
    }

    @GetMapping("/trend")
    public List<MoodTrendPoint> trend(
            @RequestHeader(value = "Authorization", required = false) String auth,
            @RequestParam(defaultValue = "4") int weeks) {
        return service.getMoodTrend(currentUser(auth), weeks);
    }

    @GetMapping("/series")
    public List<MoodSleepPoint> series(
            @RequestHeader(value = "Authorization", required = false) String auth,
            @RequestParam(defaultValue = "14") int days) {
        return service.getMoodSleepSeries(currentUser(auth), days);
    }

    @GetMapping("/insights")
    public InsightsResponse insights(
            @RequestHeader(value = "Authorization", required = false) String auth) {
        return service.getInsights(currentUser(auth));
    }

    @GetMapping("/echo")
    public EntryResponse echo(
            @RequestHeader(value = "Authorization", required = false) String auth,
            @RequestParam int vibe) {
        return service.getSmartEcho(currentUser(auth), vibe);
    }

    @PostMapping("/sleep")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void ingestSleep(
            @RequestHeader(value = "Authorization", required = false) String auth,
            @Valid @RequestBody SleepIngest body) {
        service.ingestSleep(currentUser(auth), body);
    }
}
