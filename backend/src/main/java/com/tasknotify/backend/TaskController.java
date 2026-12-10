package com.tasknotify.backend;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "*")
public class TaskController {
    private final TaskRepository repo;
    private final NotificationService notifier;

    public TaskController(TaskRepository repo, NotificationService notifier) {
        this.repo = repo;
        this.notifier = notifier;
    }

    @GetMapping
    public List<Task> list(@RequestParam String email) {
        return repo.findByOwnerEmailIgnoreCase(email);
    }

    @PostMapping
    public Task create(@RequestBody Task t) {
        t.setCompleted(false);
        Task saved = repo.save(t);
        notifier.send(saved.getOwnerEmail(), "Nueva tarea: " + saved.getTitle(),
            "<p>Creaste la tarea <b>" + saved.getTitle() + "</b></p>");
        return saved;
    }

    @PutMapping("/{id}/complete")
    public Task complete(@PathVariable Long id) {
        Task t = repo.findById(id).orElseThrow();
        t.setCompleted(true);
        Task saved = repo.save(t);
        notifier.send(saved.getOwnerEmail(), "Tarea completada: " + saved.getTitle(),
            "<p>¡Completaste <b>" + saved.getTitle() + "</b>!</p>");
        return saved;
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        repo.deleteById(id);
    }
}