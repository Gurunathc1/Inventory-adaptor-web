import { Component, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  email = '';
  password = '';
  message = '';
  loading = false;

  constructor(private authService: AuthService, private router: Router,private zone: NgZone) {}

onLogin() {
  if (!this.email || !this.password) {
    this.message = 'Please enter both email and password!';
    return;
  }

  this.loading = true;
  this.message = '';

  this.authService.login(this.email, this.password).subscribe({
    next: (res) => {
      this.loading = false;

      const role = res.user.roles[0]; 
      console.log('role', role);

      if (role === 'viewer') this.router.navigate(['/summary']);
      else if (role === 'admin') this.router.navigate(['/user-management']);
      else this.router.navigate(['/file-upload']);

      this.message = 'Login successful!';
    },
    error: (err) => {
      this.loading = false;
      this.message = err.error?.message || 'Invalid email or password';
    },
  });
}


  goBackToSignUp() {
    this.router.navigate(['/signup']);
  }


  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }
}
