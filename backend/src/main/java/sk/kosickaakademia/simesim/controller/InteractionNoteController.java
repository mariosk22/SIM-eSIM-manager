package sk.kosickaakademia.simesim.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import sk.kosickaakademia.simesim.dto.InteractionNoteRequest;
import sk.kosickaakademia.simesim.dto.InteractionNoteResponse;
import sk.kosickaakademia.simesim.service.InteractionNoteService;

import java.util.List;

@RestController
@RequestMapping("/api")
public class InteractionNoteController {

    private final InteractionNoteService noteService;

    public InteractionNoteController(InteractionNoteService noteService) {
        this.noteService = noteService;
    }

    @GetMapping("/notes")
    public ResponseEntity<List<InteractionNoteResponse>> getAll() {
        return ResponseEntity.ok(noteService.getAll());
    }

    @GetMapping("/notes/{id}")
    public ResponseEntity<InteractionNoteResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(noteService.getById(id));
    }

    @GetMapping("/customers/{customerId}/notes")
    public ResponseEntity<List<InteractionNoteResponse>> getByCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(noteService.getByCustomer(customerId));
    }

    @GetMapping("/sims/{simId}/notes")
    public ResponseEntity<List<InteractionNoteResponse>> getBySim(@PathVariable Long simId) {
        return ResponseEntity.ok(noteService.getBySim(simId));
    }

    @PostMapping("/notes")
    public ResponseEntity<InteractionNoteResponse> create(@Valid @RequestBody InteractionNoteRequest request,
                                                          Authentication authentication) {
        return new ResponseEntity<>(noteService.create(request, authentication.getName()), HttpStatus.CREATED);
    }

    @PutMapping("/notes/{id}")
    public ResponseEntity<InteractionNoteResponse> update(@PathVariable Long id,
                                                          @Valid @RequestBody InteractionNoteRequest request) {
        return ResponseEntity.ok(noteService.update(id, request));
    }

    @DeleteMapping("/notes/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        noteService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
