package com.PFE.backend.controllers;

import com.PFE.backend.services.MinioService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/logs")
public class LogController {
    private final MinioService minioService;

    public LogController(MinioService minioService) {
        this.minioService = minioService;
    }

    // GET /api/logs                             → list all log keys
    // GET /api/logs?prefix=containers/abc123/   → filter by prefix
    @GetMapping
    public ResponseEntity<List<Map<String, String>>> listLogs(
            @RequestParam(required = false) String prefix) {
        return ResponseEntity.ok(minioService.listLogs(prefix));
    }

    // GET /api/logs/content?key=containers/abc123/exec.log
    @GetMapping("/content")
    public ResponseEntity<String> getLogContent(@RequestParam String key) {
        return ResponseEntity.ok(minioService.getLogContent(key));
    }
}
