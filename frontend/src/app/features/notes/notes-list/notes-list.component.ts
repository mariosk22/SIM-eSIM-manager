import { Component, OnInit, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { InteractionNoteService } from '../../../core/services/interaction-note.service';
import { InteractionNote } from '../../../core/models/interaction-note.model';

@Component({
  selector: 'app-notes-list',
  imports: [DatePipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div class="container">
      <div class="card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
          <div>
            <h2>Záznamy komunikácie</h2>
            <p style="color: #666; margin-top: 4px;">Interná evidencia kontaktov so zákazníkmi (ponuky, hovory, follow-up).</p>
          </div>
          <a routerLink="/notes/add" class="btn btn-primary">Pridať záznam</a>
        </div>

        @if (loading()) {
          <p>Načítavam záznamy...</p>
        }

        <table>
          <thead>
            <tr>
              <th>Dátum</th>
              <th>Zákazník</th>
              <th>SIM</th>
              <th>Typ</th>
              <th>Predmet</th>
              <th>Výsledok</th>
              <th>Zamestnanec</th>
              <th>Akcie</th>
            </tr>
          </thead>
          <tbody>
            @for (item of notes(); track item.id) {
              <tr>
                <td>{{ item.createdAt | date: 'd.M.yyyy H:mm' }}</td>
                <td>{{ item.customerName }}</td>
                <td>{{ item.simIccid || '-' }}</td>
                <td>{{ typeLabel(item.type) }}</td>
                <td>{{ item.subject }}</td>
                <td>{{ outcomeLabel(item.outcome) }}</td>
                <td>{{ item.createdBy }}</td>
                <td>
                  <button class="btn btn-secondary" style="margin-right: 8px;" (click)="edit(item.id)">Upraviť</button>
                  <button class="btn btn-danger" (click)="remove(item.id)">Zmazať</button>
                </td>
              </tr>
            } @empty {
              @if (!loading()) {
                <tr>
                  <td colspan="8" style="text-align: center;">Zatiaľ žiadne záznamy komunikácie</td>
                </tr>
              }
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class NotesListComponent implements OnInit {
  private noteService = inject(InteractionNoteService);
  private router = inject(Router);

  notes = signal<InteractionNote[]>([]);
  loading = signal(true);

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.noteService.getAll().subscribe({
      next: (data) => { this.notes.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  edit(id: number) {
    this.router.navigate(['/notes/edit', id]);
  }

  remove(id: number) {
    if (confirm('Naozaj chceš zmazať tento záznam?')) {
      this.noteService.delete(id).subscribe({ next: () => this.load() });
    }
  }

  typeLabel(type: string): string {
    const map: Record<string, string> = {
      CALL: 'Hovor', EMAIL: 'E-mail', MEETING: 'Osobne', OFFER: 'Ponuka', COMPLAINT: 'Reklamácia', OTHER: 'Iné'
    };
    return map[type] ?? type;
  }

  outcomeLabel(outcome?: string): string {
    if (!outcome) return '-';
    const map: Record<string, string> = {
      INTERESTED: 'Má záujem', NOT_INTERESTED: 'Nemá záujem', FOLLOW_UP: 'Follow-up', RESOLVED: 'Vyriešené', NO_ANSWER: 'Nezdvihol'
    };
    return map[outcome] ?? outcome;
  }
}
