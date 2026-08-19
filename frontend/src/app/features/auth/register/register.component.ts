import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';
import { DevNotesComponent } from '../../../shared/components/dev-notes/dev-notes.component';
import { DevNote } from '../../../shared/components/dev-notes/dev-notes.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink, MatCardModule, MatInputModule, MatButtonModule, MatProgressSpinnerModule, DevNotesComponent],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly devNotes: DevNote[] = [
    { tech: 'java', concept: 'BCryptPasswordEncoder', explanation: 'Passwords are hashed with BCrypt before storage — never plain text. The work factor makes brute-force attacks computationally expensive.' },
    { tech: 'java', concept: 'UserDetailsService', explanation: 'Spring Security calls loadUserByUsername() to look up the user by email. Our AppUser implements UserDetails, so Spring handles session/auth automatically.' },
    { tech: 'java', concept: 'ResponseEntity', explanation: 'AuthController returns ResponseEntity<AuthResponse> so we can control the HTTP status code (201 Created for register, 200 OK for login) and body separately.' },
    { tech: 'angular', concept: 'Two-way binding [(ngModel)]', explanation: 'FormsModule enables [(ngModel)] which syncs the input value to the component property in both directions — no manual event listener needed.' },
    { tech: 'angular', concept: 'signal() for UI state', explanation: 'loading and error are signals. The button disables itself by reading loading() and the error paragraph renders conditionally — reactive without RxJS.' },
  ];

  email = '';
  username = '';
  password = '';
  readonly loading = signal(false);
  readonly error = signal('');

  submit(): void {
    if (!this.email || !this.username || !this.password) return;
    this.loading.set(true);
    this.error.set('');
    this.auth.register(this.email, this.username, this.password).subscribe({
      next: () => this.router.navigate(['/trips']),
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.status === 409 ? 'Email already in use.' : 'Registration failed. Please try again.');
      }
    });
  }
}
