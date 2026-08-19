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
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, MatCardModule, MatInputModule, MatButtonModule, MatProgressSpinnerModule, DevNotesComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly devNotes: DevNote[] = [
    { tech: 'java', concept: 'AuthenticationManager', explanation: 'Spring Security\'s AuthenticationManager validates credentials against the database using BCrypt. We never compare passwords manually — the framework handles it.' },
    { tech: 'java', concept: 'BCryptPasswordEncoder', explanation: 'Passwords are stored as bcrypt hashes, never plain text. BCrypt is intentionally slow — it adds a salt and work factor to resist brute-force attacks.' },
    { tech: 'java', concept: 'JWT generation', explanation: 'On successful login, JwtService creates a signed token containing the user\'s UUID. The server never stores this token — it\'s verified by signature on each request.' },
    { tech: 'angular', concept: 'HttpInterceptorFn', explanation: 'authInterceptor is a plain function registered with withInterceptors(). It clones every outgoing request and adds Authorization: Bearer <token> automatically.' },
    { tech: 'angular', concept: 'signal() for UI state', explanation: 'loading and error are signals. The submit button disables itself by reading loading() in the template — no manual DOM manipulation needed.' },
  ];

  email = '';
  password = '';
  readonly loading = signal(false);
  readonly error = signal('');

  submit(): void {
    if (!this.email || !this.password) return;
    this.loading.set(true);
    this.error.set('');
    this.auth.login(this.email, this.password).subscribe({
      next: () => this.router.navigate(['/trips']),
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.status === 401 ? 'Invalid email or password.' : 'Login failed. Please try again.');
      }
    });
  }
}
