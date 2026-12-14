package sk.kosickaakademia.simesim.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import sk.kosickaakademia.simesim.model.InteractionNote;
import java.util.List;

public interface InteractionNoteRepository extends JpaRepository<InteractionNote, Long> {
    List<InteractionNote> findAllByOrderByCreatedAtDesc();
    List<InteractionNote> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<InteractionNote> findBySimCardIdOrderByCreatedAtDesc(Long simCardId);
}
