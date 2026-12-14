package sk.kosickaakademia.simesim.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import sk.kosickaakademia.simesim.model.InteractionOutcome;
import sk.kosickaakademia.simesim.model.InteractionType;
import java.time.LocalDateTime;

public class InteractionNoteRequest {

    @NotNull(message = "Zákazník je povinný")
    private Long customerId;

    private Long simCardId;

    @NotNull(message = "Typ interakcie je povinný")
    private InteractionType type;

    @NotBlank(message = "Predmet je povinný")
    @Size(max = 120, message = "Predmet môže mať maximálne 120 znakov")
    private String subject;

    @NotBlank(message = "Poznámka je povinná")
    @Size(max = 2000, message = "Poznámka môže mať maximálne 2000 znakov")
    private String note;

    private InteractionOutcome outcome;

    private LocalDateTime followUpAt;

    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }

    public Long getSimCardId() { return simCardId; }
    public void setSimCardId(Long simCardId) { this.simCardId = simCardId; }

    public InteractionType getType() { return type; }
    public void setType(InteractionType type) { this.type = type; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }

    public InteractionOutcome getOutcome() { return outcome; }
    public void setOutcome(InteractionOutcome outcome) { this.outcome = outcome; }

    public LocalDateTime getFollowUpAt() { return followUpAt; }
    public void setFollowUpAt(LocalDateTime followUpAt) { this.followUpAt = followUpAt; }
}
