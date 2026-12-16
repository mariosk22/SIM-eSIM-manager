import { Component, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormField, form, required, minLength, maxLength } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

interface RegisterModel {
  username: string;
  password: string;
  confirmPassword: string;
}

@Component({
  selector: 'app-register',
  imports: [FormField, RouterLink],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div class="container">
      <div class="card" style="max-width: 420px; margin: 40px auto;">
        <h2 style="margin-bottom: 20px;">Registrácia</h2>
        <form (submit)="onSubmit($event)">
          <div class="form-group">
            <label for="username">Používateľské meno</label>
            <input id="username" type="text" [formField]="registerForm.username">
            @if (registerForm.username().touched() && registerForm.username().invalid()) {
              <div class="error-text">Používateľské meno je povinné (3 až 50 znakov)</div>
            }
          </div>

          <div class="form-group">
            <label for="password">Heslo</label>
            <input id="password" type="password" [formField]="registerForm.password">
            @if (registerForm.password().touched() && registerForm.password().invalid()) {
              <div class="error-text">Heslo je povinné (min. 4 znaky)</div>
            }
          </div>

          <div class="form-group">
            <label for="confirmPassword">Potvrdenie hesla</label>
            <input id="confirmPassword" type="password" [formField]="registerForm.confirmPassword">
            @if (registerForm.confirmPassword().touched() && registerForm.confirmPassword().invalid()) {
              <div class="error-text">Potvrdenie hesla je povinné</div>
            }
          </div>

          @if (passwordMismatch()) {
            <div class="error-text" style="margin-bottom: 12px;">Heslá sa nezhodujú</div>
          }

          <button type="submit" class="btn btn-primary" [disabled]="registerForm().invalid() || loading() || passwordMismatch()">
            {{ loading() ? 'Registrujem...' : 'Zaregistrovať sa' }}
          </button>
        </form>

        <p style="margin-top: 16px; font-size: 13px; color: #666;">
          Už máš účet? <a routerLink="/login">Prihlás sa</a>
        </p>
      </div>
    </div>
  `
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  readonly registerModel = signal<RegisterModel>({ username: '', password: '', confirmPassword: '' });
  readonly registerForm = form(this.registerModel, (path) => {
    required(path.username);
    minLength(path.username, 3);
    maxLength(path.username, 50);
    required(path.password);
    minLength(path.password, 4);
    maxLength(path.password, 100);
    required(path.confirmPassword);
  });

  loading = signal(false);

  passwordMismatch(): boolean {
    const v = this.registerForm().value();
    return !!v.confirmPassword && v.password !== v.confirmPassword;
  }

  onSubmit(event: Event) {
    event.preventDefault();
    if (this.registerForm().invalid() || this.passwordMismatch()) {
      this.registerForm().markAsTouched();
      return;
    }

    this.loading.set(true);
    const v = this.registerForm().value();
    this.authService.register({ username: v.username.trim(), password: v.password }).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/sims']);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }
}
