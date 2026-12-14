import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { InteractionNote, InteractionNoteRequest } from '../models/interaction-note.model';
import { API_BASE_URL } from '../config/api.config';

@Injectable({ providedIn: 'root' })
export class InteractionNoteService {
  private http = inject(HttpClient);
  private apiUrl = `${API_BASE_URL}/api`;

  getAll(): Observable<InteractionNote[]> {
    return this.http.get<InteractionNote[]>(`${this.apiUrl}/notes`);
  }

  getById(id: number): Observable<InteractionNote> {
    return this.http.get<InteractionNote>(`${this.apiUrl}/notes/${id}`);
  }

  getByCustomer(customerId: number): Observable<InteractionNote[]> {
    return this.http.get<InteractionNote[]>(`${this.apiUrl}/customers/${customerId}/notes`);
  }

  getBySim(simId: number): Observable<InteractionNote[]> {
    return this.http.get<InteractionNote[]>(`${this.apiUrl}/sims/${simId}/notes`);
  }

  create(request: InteractionNoteRequest): Observable<InteractionNote> {
    return this.http.post<InteractionNote>(`${this.apiUrl}/notes`, request);
  }

  update(id: number, request: InteractionNoteRequest): Observable<InteractionNote> {
    return this.http.put<InteractionNote>(`${this.apiUrl}/notes/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/notes/${id}`);
  }
}
