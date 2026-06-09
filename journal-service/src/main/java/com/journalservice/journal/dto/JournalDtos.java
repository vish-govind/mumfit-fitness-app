package com.journalservice.journal.dto;

import javax.validation.constraints.Max;
import javax.validation.constraints.Min;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Positive;
import java.time.LocalDate;

/**
 * Request and response payloads for the journal API. Plain POJOs (Java 8 — no
 * records), grouped here to keep the contract in one place. Entities are never
 * exposed directly.
 */
public final class JournalDtos {

    private JournalDtos() {
    }

    /** The three guided bright-spot prompts. */
    public static class BrightSpots {
        private String smile;
        private String proud;
        private String energy;

        public BrightSpots() {
        }

        public BrightSpots(String smile, String proud, String energy) {
            this.smile = smile;
            this.proud = proud;
            this.energy = energy;
        }

        public String getSmile() { return smile; }
        public void setSmile(String smile) { this.smile = smile; }
        public String getProud() { return proud; }
        public void setProud(String proud) { this.proud = proud; }
        public String getEnergy() { return energy; }
        public void setEnergy(String energy) { this.energy = energy; }
    }

    /** POST /api/journal/entries */
    public static class EntryRequest {
        @NotNull
        private LocalDate date;
        @Min(1)
        @Max(5)
        private int vibeLevel;
        private Double sleepHours;
        private Integer sleepBlocks;
        private BrightSpots brightSpots;
        private String drainer;
        private String coped;

        public LocalDate getDate() { return date; }
        public void setDate(LocalDate date) { this.date = date; }
        public int getVibeLevel() { return vibeLevel; }
        public void setVibeLevel(int vibeLevel) { this.vibeLevel = vibeLevel; }
        public Double getSleepHours() { return sleepHours; }
        public void setSleepHours(Double sleepHours) { this.sleepHours = sleepHours; }
        public Integer getSleepBlocks() { return sleepBlocks; }
        public void setSleepBlocks(Integer sleepBlocks) { this.sleepBlocks = sleepBlocks; }
        public BrightSpots getBrightSpots() { return brightSpots; }
        public void setBrightSpots(BrightSpots brightSpots) { this.brightSpots = brightSpots; }
        public String getDrainer() { return drainer; }
        public void setDrainer(String drainer) { this.drainer = drainer; }
        public String getCoped() { return coped; }
        public void setCoped(String coped) { this.coped = coped; }
    }

    /** Entry as returned to the client. */
    public static class EntryResponse {
        private final String id;
        private final LocalDate date;
        private final int vibeLevel;
        private final Double sleepHours;
        private final Integer sleepBlocks;
        private final BrightSpots brightSpots;
        private final String drainer;
        private final String coped;

        public EntryResponse(String id, LocalDate date, int vibeLevel, Double sleepHours,
                             Integer sleepBlocks, BrightSpots brightSpots, String drainer, String coped) {
            this.id = id;
            this.date = date;
            this.vibeLevel = vibeLevel;
            this.sleepHours = sleepHours;
            this.sleepBlocks = sleepBlocks;
            this.brightSpots = brightSpots;
            this.drainer = drainer;
            this.coped = coped;
        }

        public String getId() { return id; }
        public LocalDate getDate() { return date; }
        public int getVibeLevel() { return vibeLevel; }
        public Double getSleepHours() { return sleepHours; }
        public Integer getSleepBlocks() { return sleepBlocks; }
        public BrightSpots getBrightSpots() { return brightSpots; }
        public String getDrainer() { return drainer; }
        public String getCoped() { return coped; }
    }

    /** GET /api/journal/trend */
    public static class MoodTrendPoint {
        private final String label;
        private final double avgMood;

        public MoodTrendPoint(String label, double avgMood) {
            this.label = label;
            this.avgMood = avgMood;
        }

        public String getLabel() { return label; }
        public double getAvgMood() { return avgMood; }
    }

    /** GET /api/journal/series */
    public static class MoodSleepPoint {
        private final String date;
        private final String label;
        private final int mood;
        private final Double sleep;

        public MoodSleepPoint(String date, String label, int mood, Double sleep) {
            this.date = date;
            this.label = label;
            this.mood = mood;
            this.sleep = sleep;
        }

        public String getDate() { return date; }
        public String getLabel() { return label; }
        public int getMood() { return mood; }
        public Double getSleep() { return sleep; }
    }

    /** GET /api/journal/insights */
    public static class InsightsResponse {
        private final int totalBrightSpots;
        private final int weeksReflected;
        private final int reflectionStreak;
        private final String topEnergySource;

        public InsightsResponse(int totalBrightSpots, int weeksReflected,
                                int reflectionStreak, String topEnergySource) {
            this.totalBrightSpots = totalBrightSpots;
            this.weeksReflected = weeksReflected;
            this.reflectionStreak = reflectionStreak;
            this.topEnergySource = topEnergySource;
        }

        public int getTotalBrightSpots() { return totalBrightSpots; }
        public int getWeeksReflected() { return weeksReflected; }
        public int getReflectionStreak() { return reflectionStreak; }
        public String getTopEnergySource() { return topEnergySource; }
    }

    /** POST /api/journal/sleep — pushed by the Apple Watch companion app. */
    public static class SleepIngest {
        @NotNull
        private LocalDate date;
        @Positive
        private double hoursSlept;
        @Min(1)
        private int sleepBlocks;
        private String source;

        public LocalDate getDate() { return date; }
        public void setDate(LocalDate date) { this.date = date; }
        public double getHoursSlept() { return hoursSlept; }
        public void setHoursSlept(double hoursSlept) { this.hoursSlept = hoursSlept; }
        public int getSleepBlocks() { return sleepBlocks; }
        public void setSleepBlocks(int sleepBlocks) { this.sleepBlocks = sleepBlocks; }
        public String getSource() { return source; }
        public void setSource(String source) { this.source = source; }
    }
}
