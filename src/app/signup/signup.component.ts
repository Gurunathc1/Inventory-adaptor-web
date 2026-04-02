import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../auth/auth.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css'],
})
export class SignupComponent {
  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  message = '';
  passwordMismatch = false;
  loading = false;

  constructor(private authService: AuthService, private router: Router) {}

  checkPasswords() {
    this.passwordMismatch = this.password !== this.confirmPassword;
  }

  onSignup() {
    if (!this.name || !this.email || !this.password || !this.confirmPassword) {
      this.message = 'All fields are required!';
      return;
    }

    this.checkPasswords();
    if (this.passwordMismatch) {
      this.message = 'Passwords do not match!';
      return;
    }

    this.loading = true;

    const newUser = {
      name: this.name,
      email: this.email,
      password: this.password,
      // role is not sent, backend assigns default 'viewer'
    };

    this.authService.signup(newUser).subscribe({
      next: (res) => {
        this.loading = false;
        this.message = res.message || 'Signup successful!';
        setTimeout(() => this.router.navigate(['/login']), 1000);
      },
      error: (err) => {
        this.loading = false;
        this.message = err.error?.message || 'Signup failed. Try again.';
      },
    });
  }

  goBackToLogin() {
    this.router.navigate(['/login']);
  }
}
