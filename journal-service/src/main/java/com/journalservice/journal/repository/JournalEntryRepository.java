package com.journalservice.journal.repository;

import com.journalservice.journal.model.JournalEntry;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface JournalEntryRepository extends MongoRepository<JournalEntry, String> {

    // Inclusive date range. Expressed as an explicit query because a derived
    // "...GreaterThanEqualAndDateLessThanEqual" name emits two separate `date`
    // criteria, which the Mongo query builder cannot merge.
    @Query(value = "{ 'userId': ?0, 'date': { $gte: ?1, $lte: ?2 } }", sort = "{ 'date': 1 }")
    List<JournalEntry> findInDateRange(String userId, LocalDate from, LocalDate to);

    List<JournalEntry> findByUserIdOrderByDateDesc(String userId);

    Optional<JournalEntry> findTopByUserIdOrderByVibeLevelDescDateDesc(String userId);
}
