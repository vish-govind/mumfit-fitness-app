package com.journalservice.journal.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.time.LocalDate;

@Document(collection = "journal_entries")
@CompoundIndex(name = "user_date_idx", def = "{'userId': 1, 'date': 1}", unique = true)
public class JournalEntry {

    @Id
    private String id;

    private String userId;
    private LocalDate date;
    private int vibeLevel;        // 1-5
    private Double sleepHours;    // nullable (from Apple Watch)
    private Integer sleepBlocks;  // nullable

    private String smile;
    private String proud;
    private String energy;
    private String drainer;
    private String coped;

    private Instant createdAt = Instant.now();

    public JournalEntry() {
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public int getVibeLevel() {
        return vibeLevel;
    }

    public void setVibeLevel(int vibeLevel) {
        this.vibeLevel = vibeLevel;
    }

    public Double getSleepHours() {
        return sleepHours;
    }

    public void setSleepHours(Double sleepHours) {
        this.sleepHours = sleepHours;
    }

    public Integer getSleepBlocks() {
        return sleepBlocks;
    }

    public void setSleepBlocks(Integer sleepBlocks) {
        this.sleepBlocks = sleepBlocks;
    }

    public String getSmile() {
        return smile;
    }

    public void setSmile(String smile) {
        this.smile = smile;
    }

    public String getProud() {
        return proud;
    }

    public void setProud(String proud) {
        this.proud = proud;
    }

    public String getEnergy() {
        return energy;
    }

    public void setEnergy(String energy) {
        this.energy = energy;
    }

    public String getDrainer() {
        return drainer;
    }

    public void setDrainer(String drainer) {
        this.drainer = drainer;
    }

    public String getCoped() {
        return coped;
    }

    public void setCoped(String coped) {
        this.coped = coped;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
