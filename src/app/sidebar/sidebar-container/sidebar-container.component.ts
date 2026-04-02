import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';

interface SidebarRoute {
  path: string;
  label: string;
  roles?: string[];
}

@Component({
  selector: 'app-sidebar-container',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar-container.component.html',
  styleUrls: ['./sidebar-container.component.css'],
})
export class SidebarContainerComponent implements OnInit {
  userRole: string | null = null;

  routes: SidebarRoute[] = [
    { path: '/file-upload', label: '📁 File Upload', roles: [ 'uploader'] },
    { path: '/edit-field', label: '✏️ Edit Field', roles: [ 'uploader'] },
    { path: '/save-destination', label: '💾 Save to Destination', roles: [ 'uploader'] },
    { path: '/summary', label: '📊 Upload Summary', roles: ['viewer', 'admin', 'uploader'] },
    { path: '/user-management', label: '👥 User Management', roles: ['admin'] }, // only admin
  ];

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit() {
    this.userRole = this.auth.getUserRole();
  }

  canAccess(route: SidebarRoute): boolean {
    if (!route.roles) return true;
    return this.userRole ? route.roles.includes(this.userRole) : false;
  }

  navigate(path: string) {
    this.router.navigate([path]);
  }
}
