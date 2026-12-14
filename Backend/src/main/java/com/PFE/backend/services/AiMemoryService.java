package com.PFE.backend.services;

import com.PFE.backend.models.AiMemory;
import com.PFE.backend.repositories.AiMemoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AiMemoryService {
    private final AiMemoryRepository aiMemoryRepository;
    private final int MAX_HISTORY = 20;

    public AiMemoryService(AiMemoryRepository aiMemoryRepository) {
        this.aiMemoryRepository = aiMemoryRepository;
    }

    public List<AiMemory> getHistory(String userId) {
        return aiMemoryRepository.findTop20ByUserIdOrderByCreatedAtAsc(userId);
    }

    public void save(String userId, String role, String content) {
        AiMemory msg = new AiMemory(userId, role, content);
        aiMemoryRepository.save(msg);
    }
}
