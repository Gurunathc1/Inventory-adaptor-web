import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent {
  showDropdown = false;
  user: { name: string; email: string; role: string } = { name: '', email: '', role: '' };

  constructor(private router: Router, @Inject(PLATFORM_ID) private platformId: Object) {
    this.loadUserFromCookies();
  }

  toggleDropdown() {
    this.showDropdown = !this.showDropdown;
  }

  logout() {
    this.deleteCookie('token');
    this.deleteCookie('userEmail');
    this.deleteCookie('userRole');
  this.router.navigate(['/login']).then(() => {
    window.location.reload();
  });

  }

  private loadUserFromCookies() {
    if (!isPlatformBrowser(this.platformId)) return;

    this.user.email = this.getCookie('userEmail') || '';
    this.user.role = this.getCookie('userRole') || '';
  }

  private getCookie(name: string): string | null {
    if (!isPlatformBrowser(this.platformId)) return null;

    const nameEQ = name + '=';
    const ca = document.cookie.split(';');
    for (let c of ca) {
      c = c.trim();
      if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
  }

  private deleteCookie(name: string) {
    if (!isPlatformBrowser(this.platformId)) return;
    document.cookie = `${name}=; Max-Age=0; path=/; Secure; SameSite=Strict`;
  }
}
