package sk.kosickaakademia.simesim.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sk.kosickaakademia.simesim.dto.InteractionNoteRequest;
import sk.kosickaakademia.simesim.dto.InteractionNoteResponse;
import sk.kosickaakademia.simesim.exception.ResourceNotFoundException;
import sk.kosickaakademia.simesim.model.Customer;
import sk.kosickaakademia.simesim.model.InteractionNote;
import sk.kosickaakademia.simesim.model.SimCard;
import sk.kosickaakademia.simesim.repository.CustomerRepository;
import sk.kosickaakademia.simesim.repository.InteractionNoteRepository;
import sk.kosickaakademia.simesim.repository.SimCardRepository;

import java.util.List;

@Service
public class InteractionNoteService {

    private final InteractionNoteRepository noteRepository;
    private final CustomerRepository customerRepository;
    private final SimCardRepository simCardRepository;

    public InteractionNoteService(InteractionNoteRepository noteRepository,
                                  CustomerRepository customerRepository,
                                  SimCardRepository simCardRepository) {
        this.noteRepository = noteRepository;
        this.customerRepository = customerRepository;
        this.simCardRepository = simCardRepository;
    }

    @Transactional(readOnly = true)
    public List<InteractionNoteResponse> getAll() {
        return noteRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<InteractionNoteResponse> getByCustomer(Long customerId) {
        findCustomer(customerId);
        return noteRepository.findByCustomerIdOrderByCreatedAtDesc(customerId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<InteractionNoteResponse> getBySim(Long simCardId) {
        findSim(simCardId);
        return noteRepository.findBySimCardIdOrderByCreatedAtDesc(simCardId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public InteractionNoteResponse getById(Long id) {
        return toResponse(findNote(id));
    }

    @Transactional
    public InteractionNoteResponse create(InteractionNoteRequest request, String author) {
        InteractionNote note = new InteractionNote();
        apply(note, request);
        note.setCreatedBy(author);
        return toResponse(noteRepository.save(note));
    }

    @Transactional
    public InteractionNoteResponse update(Long id, InteractionNoteRequest request) {
        InteractionNote note = findNote(id);
        apply(note, request);
        return toResponse(noteRepository.save(note));
    }

    @Transactional
    public void delete(Long id) {
        InteractionNote note = findNote(id);
        noteRepository.delete(note);
    }

    private void apply(InteractionNote note, InteractionNoteRequest request) {
        Customer customer = findCustomer(request.getCustomerId());
        note.setCustomer(customer);
        if (request.getSimCardId() != null) {
            note.setSimCard(findSim(request.getSimCardId()));
        } else {
            note.setSimCard(null);
        }
        note.setType(request.getType());
        note.setSubject(request.getSubject().trim());
        note.setNote(request.getNote().trim());
        note.setOutcome(request.getOutcome());
        note.setFollowUpAt(request.getFollowUpAt());
    }

    private InteractionNote findNote(Long id) {
        return noteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Záznam komunikácie s ID " + id + " nebol nájdený"));
    }

    private Customer findCustomer(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Zákazník s ID " + id + " nebol nájdený"));
    }

    private SimCard findSim(Long id) {
        return simCardRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SIM karta s ID " + id + " nebola nájdená"));
    }

    private InteractionNoteResponse toResponse(InteractionNote note) {
        InteractionNoteResponse r = new InteractionNoteResponse();
        r.setId(note.getId());
        r.setCustomerId(note.getCustomer().getId());
        r.setCustomerName(note.getCustomer().getFirstName() + " " + note.getCustomer().getLastName());
        if (note.getSimCard() != null) {
            r.setSimCardId(note.getSimCard().getId());
            r.setSimIccid(note.getSimCard().getIccid());
        }
        r.setType(note.getType());
        r.setSubject(note.getSubject());
        r.setNote(note.getNote());
        r.setOutcome(note.getOutcome());
        r.setFollowUpAt(note.getFollowUpAt());
        r.setCreatedBy(note.getCreatedBy());
        r.setCreatedAt(note.getCreatedAt());
        r.setUpdatedAt(note.getUpdatedAt());
        return r;
    }
}
