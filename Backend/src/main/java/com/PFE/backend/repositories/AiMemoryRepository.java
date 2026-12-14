package com.PFE.backend.repositories;

import com.PFE.backend.models.AiMemory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AiMemoryRepository extends JpaRepository<AiMemory, String> {
    List<AiMemory> findTop20ByUserIdOrderByCreatedAtAsc(String userId);
    void deleteByUserId(String userId);
}
