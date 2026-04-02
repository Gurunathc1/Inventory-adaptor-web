import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
}

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.css']
})
export class UserManagementComponent implements OnInit {
  usersEmails: string[] = [];
  selectedEmail: string = '';
  user: User | null = null;
  selectedRole: string = '';
  message: string = '';
  loading: boolean = false;

  roles: string[] = ['admin', 'uploader', 'viewer'];
  private apiUrl = 'http://localhost:3000/api/v1/user';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.fetchAllUserEmails();
  }


  fetchAllUserEmails() {
    this.http.get<string[]>(`${this.apiUrl}/get-all-emails`, { withCredentials: true }).subscribe({
      next: (emails) => {
        this.usersEmails = emails;
      },
      error: (err) => {
        console.error(err);
        this.message = 'Failed to load user emails';
      }
    });
  }

  /** When email is selected from dropdown */
  onEmailSelect() {
    if (!this.selectedEmail) return;

    this.loading = true;
    this.message = '';

    this.http.get<User>(`${this.apiUrl}/by-email/${this.selectedEmail}`, { withCredentials: true }).subscribe({
      next: (data) => {
        this.user = data;
        this.selectedRole = data.role;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.user = null;
        this.message = err.error?.message || 'User not found';
      }
    });
  }

  updateRole() {
    if (!this.user || !this.selectedRole) return;

    this.http.post(
      `${this.apiUrl}/${this.user.email}?role=${this.selectedRole}`,
      {},
      { withCredentials: true }
    ).subscribe({
      next: () => {
        this.message = 'Role updated successfully';
      },
      error: (err) => {
        if (err.status === 401) {
          this.message = 'Unauthorized — please log in again.';
        } else {
          this.message = 'Failed to update role';
        }
      }
    });
  }
}
