package com.tasknotify.backend;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import java.util.Map;

@Service
public class NotificationService {
    private final RestClient client = RestClient.create();

    @Value("${worker.url}")
    private String workerUrl;

    @Value("${worker.secret}")
    private String secret;

    public void send(String to, String subject, String html) {
        try {
            client.post().uri(workerUrl)
                .header("x-secret", secret)
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("to", to, "subject", subject, "html", html))
                .retrieve().toBodilessEntity();
        } catch (Exception e) {
            System.err.println("Fallo al notificar: " + e.getMessage());
        }
    }
}