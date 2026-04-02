import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';

import jwt_decode from 'jwt-decode';
import { AuthService } from './auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {

  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean {
    const token = this.authService.getToken();
    if (!token) {
      this.router.navigate(['/login']);
      return false;
    }

    const decoded: any = jwt_decode(token);
    const roles: string[] = decoded.roles || [];

    if (roles.includes('ADMIN')) {
      return true;
    }

    this.router.navigate(['/unauthorized']);
    return false;
  }
}
