package com.journalservice.journal.service;

import com.journalservice.journal.dto.JournalDtos.EntryResponse;
import com.journalservice.journal.dto.JournalDtos.InsightsResponse;
import com.journalservice.journal.dto.JournalDtos.MoodTrendPoint;
import com.journalservice.journal.model.JournalEntry;
import com.journalservice.journal.repository.JournalEntryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class JournalServiceTest {

    private static final String USER = "user-1";

    @Mock
    private JournalEntryRepository repo;

    private JournalService service;

    @BeforeEach
    void setUp() {
        service = new JournalService(repo);
    }

    private JournalEntry entry(String id, LocalDate date, int vibe, String smile, String proud, String energy) {
        JournalEntry e = new JournalEntry();
        e.setId(id);
        e.setUserId(USER);
        e.setDate(date);
        e.setVibeLevel(vibe);
        e.setSmile(smile);
        e.setProud(proud);
        e.setEnergy(energy);
        return e;
    }

    @Test
    void countsBrightSpotsIgnoringBlanks() {
        List<JournalEntry> all = Arrays.asList(
                entry("1", LocalDate.now(), 4, "Smiled", "Proud", "Walk"),
                entry("2", LocalDate.now().minusWeeks(1), 3, "Laughed", "", "Walk")); // blank proud not counted
        when(repo.findByUserIdOrderByDateDesc(USER)).thenReturn(all);

        InsightsResponse insights = service.getInsights(USER);

        assertThat(insights.getTotalBrightSpots()).isEqualTo(5); // 3 + 2
        assertThat(insights.getTopEnergySource()).isEqualTo("Walk");
        assertThat(insights.getWeeksReflected()).isEqualTo(2);
    }

    @Test
    void computesConsecutiveWeekStreak() {
        List<JournalEntry> all = Arrays.asList(
                entry("1", LocalDate.now(), 4, "a", "b", "c"),
                entry("2", LocalDate.now().minusWeeks(1), 3, "a", "b", "c"));
        when(repo.findByUserIdOrderByDateDesc(USER)).thenReturn(all);

        assertThat(service.getInsights(USER).getReflectionStreak()).isEqualTo(2);
    }

    @Test
    void smartEchoReflectsBrightestMemoryOnHardDays() {
        JournalEntry brightest = entry("bright", LocalDate.now().minusWeeks(3), 5, "Danced", "", "");
        when(repo.findTopByUserIdOrderByVibeLevelDescDateDesc(USER)).thenReturn(Optional.of(brightest));

        EntryResponse echo = service.getSmartEcho(USER, 1);

        assertThat(echo).isNotNull();
        assertThat(echo.getId()).isEqualTo("bright");
    }

    @Test
    void smartEchoUsesMostRecentOnGoodDays() {
        JournalEntry recent = entry("recent", LocalDate.now(), 4, "Today", "", "");
        when(repo.findByUserIdOrderByDateDesc(USER)).thenReturn(Arrays.asList(recent));

        EntryResponse echo = service.getSmartEcho(USER, 4);

        assertThat(echo.getId()).isEqualTo("recent");
    }

    @Test
    void averagesVibeLevelPerWeek() {
        when(repo.findInDateRange(anyString(), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(Arrays.asList(
                        entry("a", LocalDate.now(), 4, "", "", ""),
                        entry("b", LocalDate.now(), 2, "", "", "")));

        List<MoodTrendPoint> trend = service.getMoodTrend(USER, 2);

        assertThat(trend).hasSize(2);
        assertThat(trend.get(0).getLabel()).isEqualTo("1w ago");
        assertThat(trend.get(1).getLabel()).isEqualTo("This week");
        assertThat(trend.get(1).getAvgMood()).isEqualTo(3.0); // (4 + 2) / 2
    }
}
