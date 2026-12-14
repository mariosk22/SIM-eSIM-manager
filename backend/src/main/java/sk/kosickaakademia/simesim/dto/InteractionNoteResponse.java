package sk.kosickaakademia.simesim.dto;

import sk.kosickaakademia.simesim.model.InteractionOutcome;
import sk.kosickaakademia.simesim.model.InteractionType;
import java.time.LocalDateTime;

public class InteractionNoteResponse {
    private Long id;
    private Long customerId;
    private String customerName;
    private Long simCardId;
    private String simIccid;
    private InteractionType type;
    private String subject;
    private String note;
    private InteractionOutcome outcome;
    private LocalDateTime followUpAt;
    private String createdBy;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public Long getSimCardId() { return simCardId; }
    public void setSimCardId(Long simCardId) { this.simCardId = simCardId; }
    public String getSimIccid() { return simIccid; }
    public void setSimIccid(String simIccid) { this.simIccid = simIccid; }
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
    public String getCreatedBy() { return createdBy; }
    public void setCreatedBy(String createdBy) { this.createdBy = createdBy; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
