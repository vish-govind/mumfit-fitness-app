package com.journalservice.journal.service;

import com.journalservice.journal.dto.JournalDtos.BrightSpots;
import com.journalservice.journal.dto.JournalDtos.EntryRequest;
import com.journalservice.journal.dto.JournalDtos.EntryResponse;
import com.journalservice.journal.dto.JournalDtos.InsightsResponse;
import com.journalservice.journal.dto.JournalDtos.MoodSleepPoint;
import com.journalservice.journal.dto.JournalDtos.MoodTrendPoint;
import com.journalservice.journal.dto.JournalDtos.SleepIngest;
import com.journalservice.journal.model.JournalEntry;
import com.journalservice.journal.repository.JournalEntryRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.TextStyle;
import java.time.temporal.WeekFields;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.TreeSet;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * The journal analytics engine: weekly mood trends, the sleep/mood series,
 * reflection insights (bright-spot counts, streaks, top energy source) and the
 * "smart echo" that resurfaces a brighter memory on a hard day.
 */
@Service
public class JournalService {

    private static final Locale UK = Locale.UK;
    private final JournalEntryRepository repo;

    public JournalService(JournalEntryRepository repo) {
        this.repo = repo;
    }

    public EntryResponse save(String userId, EntryRequest request) {
        JournalEntry entry = repo
                .findInDateRange(userId, request.getDate(), request.getDate())
                .stream().findFirst()
                .orElseGet(JournalEntry::new);

        entry.setUserId(userId);
        entry.setDate(request.getDate());
        entry.setVibeLevel(request.getVibeLevel());
        if (request.getSleepHours() != null) {
            entry.setSleepHours(request.getSleepHours());
        }
        if (request.getSleepBlocks() != null) {
            entry.setSleepBlocks(request.getSleepBlocks());
        }
        BrightSpots spots = request.getBrightSpots();
        if (spots != null) {
            entry.setSmile(spots.getSmile());
            entry.setProud(spots.getProud());
            entry.setEnergy(spots.getEnergy());
        }
        entry.setDrainer(request.getDrainer());
        entry.setCoped(request.getCoped());
        return toResponse(repo.save(entry));
    }

    /** Sleep arriving from the Apple Watch companion app upserts that day's entry. */
    public void ingestSleep(String userId, SleepIngest sleep) {
        JournalEntry entry = repo
                .findInDateRange(userId, sleep.getDate(), sleep.getDate())
                .stream().findFirst()
                .orElseGet(() -> {
                    JournalEntry created = new JournalEntry();
                    created.setUserId(userId);
                    created.setDate(sleep.getDate());
                    created.setVibeLevel(3);
                    return created;
                });
        entry.setSleepHours(sleep.getHoursSlept());
        entry.setSleepBlocks(sleep.getSleepBlocks());
        repo.save(entry);
    }

    public List<EntryResponse> getEntries(String userId, LocalDate from, LocalDate to) {
        return repo.findInDateRange(userId, from, to)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<MoodTrendPoint> getMoodTrend(String userId, int weeks) {
        LocalDate today = LocalDate.now();
        List<MoodTrendPoint> out = new ArrayList<>();
        for (int w = weeks - 1; w >= 0; w--) {
            LocalDate end = today.minusWeeks(w);
            LocalDate start = end.minusDays(6);
            List<JournalEntry> inWeek = repo.findInDateRange(userId, start, end);
            double avg = inWeek.stream().mapToInt(JournalEntry::getVibeLevel).average().orElse(0);
            String label = w == 0 ? "This week" : w + "w ago";
            out.add(new MoodTrendPoint(label, Math.round(avg * 10.0) / 10.0));
        }
        return out;
    }

    public List<MoodSleepPoint> getMoodSleepSeries(String userId, int days) {
        LocalDate today = LocalDate.now();
        List<JournalEntry> entries =
                repo.findInDateRange(userId, today.minusDays(days - 1L), today);
        return entries.stream()
                .map(e -> new MoodSleepPoint(
                        e.getDate().toString(),
                        e.getDate().getDayOfWeek().getDisplayName(TextStyle.SHORT, UK),
                        e.getVibeLevel(),
                        e.getSleepHours()))
                .collect(Collectors.toList());
    }

    public InsightsResponse getInsights(String userId) {
        List<JournalEntry> all = repo.findByUserIdOrderByDateDesc(userId);

        int brightSpots = all.stream()
                .mapToInt(e -> (int) Stream.of(e.getSmile(), e.getProud(), e.getEnergy())
                        .filter(JournalService::isFilled).count())
                .sum();

        WeekFields wf = WeekFields.of(UK);
        Set<String> weeks = all.stream()
                .map(e -> e.getDate().getYear() + "-" + e.getDate().get(wf.weekOfWeekBasedYear()))
                .collect(Collectors.toSet());

        String topEnergy = all.stream()
                .map(JournalEntry::getEnergy)
                .filter(JournalService::isFilled)
                .collect(Collectors.groupingBy(s -> s, Collectors.counting()))
                .entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse("—");

        return new InsightsResponse(brightSpots, weeks.size(), computeStreak(all), topEnergy);
    }

    /** Smart echo: on a hard day (vibe <= 2) reflect back the brightest memory. */
    public EntryResponse getSmartEcho(String userId, int vibe) {
        Optional<JournalEntry> chosen = vibe <= 2
                ? repo.findTopByUserIdOrderByVibeLevelDescDateDesc(userId)
                : repo.findByUserIdOrderByDateDesc(userId).stream().findFirst();
        return chosen.map(this::toResponse).orElse(null);
    }

    /** Consecutive ISO weeks (ending this week) that contain at least one entry. */
    private int computeStreak(List<JournalEntry> entries) {
        WeekFields wf = WeekFields.of(UK);
        Set<Integer> weeks = entries.stream()
                .map(e -> e.getDate().get(wf.weekOfWeekBasedYear()))
                .collect(Collectors.toCollection(TreeSet::new));
        int current = LocalDate.now().get(wf.weekOfWeekBasedYear());
        int streak = 0;
        while (weeks.contains(current)) {
            streak++;
            current--;
        }
        return streak;
    }

    private static boolean isFilled(String value) {
        return value != null && !value.trim().isEmpty();
    }

    private EntryResponse toResponse(JournalEntry e) {
        return new EntryResponse(
                e.getId(),
                e.getDate(),
                e.getVibeLevel(),
                e.getSleepHours(),
                e.getSleepBlocks(),
                new BrightSpots(e.getSmile(), e.getProud(), e.getEnergy()),
                e.getDrainer(),
                e.getCoped());
    }
}
