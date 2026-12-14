import { Component, OnInit, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormField, form, required, maxLength } from '@angular/forms/signals';
import { SimService } from '../../../core/services/sim.service';
import { InteractionNoteService } from '../../../core/services/interaction-note.service';
import { SimCard } from '../../../core/models/sim-card.model';
import { InteractionNote, InteractionNoteRequest, InteractionType, InteractionOutcome } from '../../../core/models/interaction-note.model';

interface QuickNoteModel {
  type: '' | InteractionType;
  subject: string;
  note: string;
  outcome: '' | InteractionOutcome;
}

@Component({
  selector: 'app-sim-notes',
  imports: [DatePipe, FormField],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div class="container">
      <div class="card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
          <h2>Záznamy komunikácie k SIM karte</h2>
          <button class="btn btn-secondary" (click)="goBack()">Späť na SIM karty</button>
        </div>

        @if (sim(); as currentSim) {
          <p style="margin-bottom: 20px;">
            <strong>ICCID:</strong> {{ currentSim.iccid }}
            &nbsp;|&nbsp;
            <strong>Zákazník:</strong> {{ currentSim.customerName || '-' }}
          </p>
        }

        <h3 style="margin-bottom: 12px;">Pridať záznam</h3>
        @if (sim()?.customerId) {
          <form (submit)="onSubmit($event)" style="max-width: 700px; margin-bottom: 24px;">
            <div class="form-group">
              <label for="type">Typ interakcie *</label>
              <select id="type" [formField]="quickForm.type">
                <option value="">Vyber typ</option>
                <option value="CALL">Hovor</option>
                <option value="EMAIL">E-mail</option>
                <option value="MEETING">Osobné stretnutie</option>
                <option value="OFFER">Ponuka</option>
                <option value="COMPLAINT">Reklamácia / sťažnosť</option>
                <option value="OTHER">Iné</option>
              </select>
              @if (quickForm.type().touched() && quickForm.type().invalid()) {
                <div class="error-text">Vyber typ interakcie</div>
              }
            </div>
            <div class="form-group">
              <label for="subject">Predmet *</label>
              <input id="subject" type="text" [formField]="quickForm.subject">
              @if (quickForm.subject().touched() && quickForm.subject().invalid()) {
                <div class="error-text">Predmet je povinný</div>
              }
            </div>
            <div class="form-group">
              <label for="note">Poznámka *</label>
              <textarea id="note" rows="4" [formField]="quickForm.note" placeholder="Čo sa riešilo, čo bolo ponúknuté..."></textarea>
              @if (quickForm.note().touched() && quickForm.note().invalid()) {
                <div class="error-text">Poznámka je povinná</div>
              }
            </div>
            <div class="form-group">
              <label for="outcome">Výsledok</label>
              <select id="outcome" [formField]="quickForm.outcome">
                <option value="">Bez výsledku</option>
                <option value="INTERESTED">Má záujem</option>
                <option value="NOT_INTERESTED">Nemá záujem</option>
                <option value="FOLLOW_UP">Potrebuje follow-up</option>
                <option value="RESOLVED">Vyriešené</option>
                <option value="NO_ANSWER">Nezdvihol / bez odpovede</option>
              </select>
            </div>
            <button type="submit" class="btn btn-primary" [disabled]="quickForm().invalid() || saving()">
              {{ saving() ? 'Ukladám...' : 'Uložiť záznam' }}
            </button>
          </form>
        } @else {
          <p style="margin-bottom: 24px; color: #666;">Pre pridanie záznamu musí byť SIM karta priradená zákazníkovi.</p>
        }

        <h3 style="margin-bottom: 12px;">História komunikácie</h3>
        @if (loading()) {
          <p>Načítavam záznamy...</p>
        }
        <table>
          <thead>
            <tr>
              <th>Dátum</th>
              <th>Typ</th>
              <th>Predmet</th>
              <th>Poznámka</th>
              <th>Výsledok</th>
              <th>Zamestnanec</th>
              <th>Akcie</th>
            </tr>
          </thead>
          <tbody>
            @for (item of notes(); track item.id) {
              <tr>
                <td>{{ item.createdAt | date: 'd.M.yyyy H:mm' }}</td>
                <td>{{ typeLabel(item.type) }}</td>
                <td>{{ item.subject }}</td>
                <td>{{ item.note }}</td>
                <td>{{ outcomeLabel(item.outcome) }}</td>
                <td>{{ item.createdBy }}</td>
                <td>
                  <button class="btn btn-danger" (click)="remove(item.id)">Zmazať</button>
                </td>
              </tr>
            } @empty {
              @if (!loading()) {
                <tr>
                  <td colspan="7" style="text-align: center;">Zatiaľ žiadne záznamy pre túto SIM kartu</td>
                </tr>
              }
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class SimNotesComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private simService = inject(SimService);
  private noteService = inject(InteractionNoteService);

  simId = 0;
  sim = signal<SimCard | null>(null);
  notes = signal<InteractionNote[]>([]);
  loading = signal(true);
  saving = signal(false);

  readonly quickModel = signal<QuickNoteModel>({ type: '', subject: '', note: '', outcome: '' });
  readonly quickForm = form(this.quickModel, (path) => {
    required(path.type);
    required(path.subject);
    maxLength(path.subject, 120);
    required(path.note);
    maxLength(path.note, 2000);
  });

  ngOnInit() {
    this.simId = +(this.route.snapshot.paramMap.get('id') ?? 0);
    this.simService.getById(this.simId).subscribe({ next: (d) => this.sim.set(d) });
    this.loadNotes();
  }

  loadNotes() {
    this.loading.set(true);
    this.noteService.getBySim(this.simId).subscribe({
      next: (d) => { this.notes.set(d); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  onSubmit(event: Event) {
    event.preventDefault();
    if (this.quickForm().invalid()) { this.quickForm().markAsTouched(); return; }
    const s = this.sim();
    if (!s?.customerId) return;
    const v = this.quickForm().value();
    const request: InteractionNoteRequest = {
      customerId: s.customerId,
      simCardId: this.simId,
      type: v.type as InteractionType,
      subject: v.subject.trim(),
      note: v.note.trim(),
      outcome: v.outcome ? (v.outcome as InteractionOutcome) : null,
      followUpAt: null
    };
    this.saving.set(true);
    this.noteService.create(request).subscribe({
      next: () => {
        this.saving.set(false);
        this.quickForm().reset({ type: '', subject: '', note: '', outcome: '' });
        this.loadNotes();
      },
      error: () => this.saving.set(false)
    });
  }

  remove(id: number) {
    if (confirm('Naozaj chceš zmazať tento záznam?')) {
      this.noteService.delete(id).subscribe({ next: () => this.loadNotes() });
    }
  }

  goBack() { this.router.navigate(['/sims']); }

  typeLabel(type: string): string {
    const map: Record<string, string> = { CALL: 'Hovor', EMAIL: 'E-mail', MEETING: 'Osobne', OFFER: 'Ponuka', COMPLAINT: 'Reklamácia', OTHER: 'Iné' };
    return map[type] ?? type;
  }
  outcomeLabel(outcome?: string): string {
    if (!outcome) return '-';
    const map: Record<string, string> = { INTERESTED: 'Má záujem', NOT_INTERESTED: 'Nemá záujem', FOLLOW_UP: 'Follow-up', RESOLVED: 'Vyriešené', NO_ANSWER: 'Nezdvihol' };
    return map[outcome] ?? outcome;
  }
}
