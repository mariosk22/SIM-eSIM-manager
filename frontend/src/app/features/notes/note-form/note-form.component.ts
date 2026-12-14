import { Component, OnInit, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormField, form, required, maxLength } from '@angular/forms/signals';
import { InteractionNoteService } from '../../../core/services/interaction-note.service';
import { CustomerService } from '../../../core/services/customer.service';
import { SimService } from '../../../core/services/sim.service';
import { Customer } from '../../../core/models/customer.model';
import { SimCard } from '../../../core/models/sim-card.model';
import { InteractionNoteRequest, InteractionType, InteractionOutcome } from '../../../core/models/interaction-note.model';

interface NoteFormModel {
  customerId: string;
  simCardId: string;
  type: '' | InteractionType;
  subject: string;
  note: string;
  outcome: '' | InteractionOutcome;
  followUpAt: string;
}

@Component({
  selector: 'app-note-form',
  imports: [FormField],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div class="container">
      <div class="card" style="max-width: 760px; margin: 20px auto;">
        <h2 style="margin-bottom: 20px;">{{ isEditMode ? 'Upraviť záznam komunikácie' : 'Nový záznam komunikácie' }}</h2>

        <form (submit)="onSubmit($event)">
          <div class="form-group">
            <label for="customerId">Zákazník *</label>
            <select id="customerId" [formField]="noteForm.customerId">
              <option value="">Vyber zákazníka</option>
              @for (c of customers(); track c.id) {
                <option [value]="c.id">{{ c.firstName }} {{ c.lastName }} ({{ c.email }})</option>
              }
            </select>
            @if (noteForm.customerId().touched() && noteForm.customerId().invalid()) {
              <div class="error-text">Vyber zákazníka</div>
            }
          </div>

          <div class="form-group">
            <label for="simCardId">SIM karta (voliteľné)</label>
            <select id="simCardId" [formField]="noteForm.simCardId">
              <option value="">Bez väzby na SIM</option>
              @for (s of sims(); track s.id) {
                <option [value]="s.id">{{ s.iccid }}{{ s.customerName ? ' - ' + s.customerName : '' }}</option>
              }
            </select>
          </div>

          <div class="form-group">
            <label for="type">Typ interakcie *</label>
            <select id="type" [formField]="noteForm.type">
              <option value="">Vyber typ</option>
              <option value="CALL">Hovor</option>
              <option value="EMAIL">E-mail</option>
              <option value="MEETING">Osobné stretnutie</option>
              <option value="OFFER">Ponuka</option>
              <option value="COMPLAINT">Reklamácia / sťažnosť</option>
              <option value="OTHER">Iné</option>
            </select>
            @if (noteForm.type().touched() && noteForm.type().invalid()) {
              <div class="error-text">Vyber typ interakcie</div>
            }
          </div>

          <div class="form-group">
            <label for="subject">Predmet *</label>
            <input id="subject" type="text" [formField]="noteForm.subject">
            @if (noteForm.subject().touched() && noteForm.subject().invalid()) {
              <div class="error-text">Predmet je povinný (max. 120 znakov)</div>
            }
          </div>

          <div class="form-group">
            <label for="note">Záznam / poznámka *</label>
            <textarea id="note" rows="5" [formField]="noteForm.note" placeholder="Čo sa riešilo, čo bolo ponúknuté, dohoda..."></textarea>
            @if (noteForm.note().touched() && noteForm.note().invalid()) {
              <div class="error-text">Poznámka je povinná (max. 2000 znakov)</div>
            }
          </div>

          <div class="form-group">
            <label for="outcome">Výsledok</label>
            <select id="outcome" [formField]="noteForm.outcome">
              <option value="">Bez výsledku</option>
              <option value="INTERESTED">Má záujem</option>
              <option value="NOT_INTERESTED">Nemá záujem</option>
              <option value="FOLLOW_UP">Potrebuje follow-up</option>
              <option value="RESOLVED">Vyriešené</option>
              <option value="NO_ANSWER">Nezdvihol / bez odpovede</option>
            </select>
          </div>

          <div class="form-group">
            <label for="followUpAt">Follow-up dátum (voliteľné)</label>
            <input id="followUpAt" type="datetime-local" [formField]="noteForm.followUpAt">
          </div>

          <button type="submit" class="btn btn-primary" style="margin-right: 10px;" [disabled]="noteForm().invalid() || saving()">
            {{ saving() ? 'Ukladám...' : 'Uložiť' }}
          </button>
          <button type="button" class="btn btn-secondary" (click)="cancel()">Zrušiť</button>
        </form>
      </div>
    </div>
  `
})
export class NoteFormComponent implements OnInit {
  private noteService = inject(InteractionNoteService);
  private customerService = inject(CustomerService);
  private simService = inject(SimService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  isEditMode = false;
  noteId?: number;
  saving = signal(false);
  customers = signal<Customer[]>([]);
  sims = signal<SimCard[]>([]);

  readonly noteModel = signal<NoteFormModel>({
    customerId: '',
    simCardId: '',
    type: '',
    subject: '',
    note: '',
    outcome: '',
    followUpAt: ''
  });

  readonly noteForm = form(this.noteModel, (path) => {
    required(path.customerId);
    required(path.type);
    required(path.subject);
    maxLength(path.subject, 120);
    required(path.note);
    maxLength(path.note, 2000);
  });

  ngOnInit() {
    this.customerService.getAll().subscribe({ next: (d) => this.customers.set(d) });
    this.simService.getAll().subscribe({ next: (d) => this.sims.set(d) });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.noteId = +id;
      this.noteService.getById(this.noteId).subscribe({
        next: (n) => this.noteModel.set({
          customerId: String(n.customerId),
          simCardId: n.simCardId ? String(n.simCardId) : '',
          type: n.type,
          subject: n.subject,
          note: n.note,
          outcome: n.outcome ?? '',
          followUpAt: n.followUpAt ? n.followUpAt.slice(0, 16) : ''
        })
      });
    }
  }

  onSubmit(event: Event) {
    event.preventDefault();
    if (this.noteForm().invalid()) {
      this.noteForm().markAsTouched();
      return;
    }
    const v = this.noteForm().value();
    const request: InteractionNoteRequest = {
      customerId: Number(v.customerId),
      simCardId: v.simCardId ? Number(v.simCardId) : null,
      type: v.type as InteractionType,
      subject: v.subject.trim(),
      note: v.note.trim(),
      outcome: v.outcome ? (v.outcome as InteractionOutcome) : null,
      followUpAt: v.followUpAt ? v.followUpAt : null
    };

    this.saving.set(true);
    const obs = this.isEditMode && this.noteId
      ? this.noteService.update(this.noteId, request)
      : this.noteService.create(request);

    obs.subscribe({
      next: () => { this.saving.set(false); this.router.navigate(['/notes']); },
      error: () => this.saving.set(false)
    });
  }

  cancel() {
    this.router.navigate(['/notes']);
  }
}
